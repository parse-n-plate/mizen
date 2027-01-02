import { createHash, randomUUID } from "node:crypto";
import type { ParsedRecipe } from "@/lib/types";
import { slugifyRecipeTitle } from "@/lib/recipes/save";
import type { Db, Queryable } from "./db";
import type { StoredRecipe } from "./recipe-format";

const COLUMNS = "id, slug, recipe, source_url, is_favorite, revision, created_at, updated_at";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isRecipeId(value: string): boolean {
  return UUID.test(value);
}

export interface RecipeRow extends StoredRecipe {
  is_favorite: boolean;
}

interface RawRow {
  id: string;
  slug: string;
  recipe: ParsedRecipe | string;
  source_url: string | null;
  is_favorite: boolean;
  revision: number;
  created_at: Date | string;
  updated_at: Date | string;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toRow(raw: RawRow): RecipeRow {
  return {
    id: raw.id,
    slug: raw.slug,
    recipe: typeof raw.recipe === "string" ? (JSON.parse(raw.recipe) as ParsedRecipe) : raw.recipe,
    source_url: raw.source_url,
    is_favorite: raw.is_favorite,
    revision: Number(raw.revision),
    created_at: toIso(raw.created_at),
    updated_at: toIso(raw.updated_at),
  };
}

/** A stable, well-formed recipe ID computed from `seed`: the same seed always gives the same ID. */
export function derivedRecipeId(seed: unknown): string {
  const hex = createHash("sha256").update(JSON.stringify(seed)).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

async function ownerOf(tx: Queryable, id: string): Promise<string | null> {
  const { rows } = await tx.query<{ user_id: string }>(
    `select user_id from public.recipes where id = $1`,
    [id]
  );
  return rows[0]?.user_id ?? null;
}

export function newRecipeSlug(title: string): string {
  return `${slugifyRecipeTitle(title) || "recipe"}-${randomUUID().slice(0, 8)}`;
}

/** A recipe from a backup or export file, ready to insert as-is. */
export interface RecipeImport {
  id: string;
  slug: string;
  recipe: ParsedRecipe;
  source_url: string | null;
  is_favorite: boolean;
  revision: number;
  created_at: string | null;
  updated_at: string | null;
}

/**
 * Reads and writes one person's recipes in the `recipes` table the Mizen app uses, so both
 * surfaces work on the same records. Every statement is limited to that person's rows.
 */
export class RecipeStore {
  constructor(
    private readonly db: Db,
    readonly userId: string
  ) {}

  async list(): Promise<RecipeRow[]> {
    const { rows } = await this.db.query<RawRow>(
      `select ${COLUMNS} from public.recipes where user_id = $1 order by updated_at desc, id`,
      [this.userId]
    );
    return rows.map(toRow);
  }

  async get(id: string): Promise<RecipeRow | null> {
    if (!isRecipeId(id)) return null;
    const { rows } = await this.db.query<RawRow>(
      `select ${COLUMNS} from public.recipes where id = $1 and user_id = $2`,
      [id, this.userId]
    );
    return rows[0] ? toRow(rows[0]) : null;
  }

  async create(recipe: ParsedRecipe): Promise<RecipeRow> {
    const { rows } = await this.db.query<RawRow>(
      `insert into public.recipes (user_id, slug, recipe, source_url)
       values ($1, $2, $3::jsonb, $4) returning ${COLUMNS}`,
      [this.userId, newRecipeSlug(recipe.title), JSON.stringify(recipe), recipe.sourceUrl ?? null]
    );
    return toRow(rows[0]);
  }

  /**
   * Saves `recipe` only if the stored revision still equals `expectedRevision`. The check and the
   * write are one statement, so two edits based on the same revision cannot both succeed.
   * Returns `null` when the recipe is missing or has moved on.
   */
  async update(
    id: string,
    expectedRevision: number,
    recipe: ParsedRecipe,
    sourceUrl: string | null
  ): Promise<RecipeRow | null> {
    if (!isRecipeId(id)) return null;
    const { rows } = await this.db.query<RawRow>(
      `update public.recipes set recipe = $1::jsonb, source_url = $2, updated_at = now()
       where id = $3 and user_id = $4 and revision = $5 returning ${COLUMNS}`,
      [JSON.stringify(recipe), sourceUrl, id, this.userId, expectedRevision]
    );
    return rows[0] ? toRow(rows[0]) : null;
  }

  /**
   * Inserts recipes from a backup or export in one transaction. Recipes already in this library
   * are left untouched and reported as skipped, so running an import twice adds nothing.
   */
  async importAll(
    items: RecipeImport[],
    options: { dryRun: boolean }
  ): Promise<{ imported: string[]; skipped: string[] }> {
    const run = async (tx: Queryable) => {
      const imported: string[] = [];
      const skipped: string[] = [];
      for (const item of items) {
        // An ID can only be used once in the table. If another account already has it, this
        // library's copy gets its own ID, derived from the original so a rerun finds it again.
        let id = item.id;
        let owner = await ownerOf(tx, id);
        if (owner && owner !== this.userId) {
          id = derivedRecipeId([this.userId, item.id]);
          owner = await ownerOf(tx, id);
        }
        if (owner) {
          skipped.push(item.id);
          continue;
        }
        imported.push(item.id);
        if (options.dryRun) continue;

        // Slugs are unique across the table; keep the original so shared links still work,
        // unless another recipe already uses it.
        const taken = await tx.query(`select 1 from public.recipes where slug = $1`, [item.slug]);
        const slug = taken.rows.length > 0 ? newRecipeSlug(item.recipe.title) : item.slug;
        await tx.query(
          `insert into public.recipes
             (id, user_id, slug, recipe, source_url, is_favorite, revision, created_at, updated_at)
           values ($1, $2, $3, $4::jsonb, $5, $6, $7,
             coalesce($8::timestamptz, now()), coalesce($9::timestamptz, now()))`,
          [
            id,
            this.userId,
            slug,
            JSON.stringify(item.recipe),
            item.source_url,
            item.is_favorite,
            item.revision,
            item.created_at,
            item.updated_at,
          ]
        );
      }
      return { imported, skipped };
    };
    return this.db.transaction(run);
  }
}

/**
 * Finds whose library this server works on. With `email` set, that account; otherwise the only
 * account in the database. Throws a readable message when the answer is not clear.
 */
export async function resolveLibraryUserId(db: Queryable, email?: string): Promise<string> {
  if (email) {
    const { rows } = await db.query<{ id: string }>(
      `select id from auth.users where lower(email) = lower($1)`,
      [email.trim()]
    );
    if (rows.length === 0) {
      throw new Error(
        `No Mizen account uses the email in MIZEN_MCP_USER_EMAIL. Add the person in Supabase under Authentication → Users first.`
      );
    }
    return rows[0].id;
  }

  const { rows } = await db.query<{ id: string }>(
    `select id from auth.users order by created_at limit 2`
  );
  if (rows.length === 0) {
    throw new Error(
      "The database has no accounts yet. Add yourself in Supabase under Authentication → Users first."
    );
  }
  if (rows.length > 1) {
    throw new Error(
      "The database has more than one account. Set MIZEN_MCP_USER_EMAIL to the email of the library this server should use."
    );
  }
  return rows[0].id;
}
