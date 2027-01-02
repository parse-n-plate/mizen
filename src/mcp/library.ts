import type { ParsedRecipe } from "@/lib/types";
import {
  derivedRecipeId,
  isRecipeId,
  newRecipeSlug,
  type RecipeImport,
  type RecipeStore,
} from "./store";

export const LIBRARY_FORMAT = "mizen-library";
export const LIBRARY_VERSION = 1;

export interface LibraryFile {
  format: typeof LIBRARY_FORMAT;
  version: number;
  exported_at: string;
  recipes: Array<
    Omit<RecipeImport, "created_at" | "updated_at"> & {
      created_at: string;
      updated_at: string;
    }
  >;
}

/** Everything needed to rebuild the library in an empty database. */
export async function buildBackup(store: RecipeStore, now = new Date()): Promise<LibraryFile> {
  const rows = await store.list();
  return {
    format: LIBRARY_FORMAT,
    version: LIBRARY_VERSION,
    exported_at: now.toISOString(),
    recipes: rows
      .map((row) => ({
        id: row.id,
        slug: row.slug,
        recipe: row.recipe,
        source_url: row.source_url,
        is_favorite: row.is_favorite,
        revision: row.revision,
        created_at: row.created_at,
        updated_at: row.updated_at,
      }))
      .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id)),
  };
}

export interface InvalidEntry {
  index: number;
  title?: string;
  reason: string;
}

export interface ParsedLibrary {
  recipes: RecipeImport[];
  invalid: InvalidEntry[];
  duplicatesInFile: number;
}

function isoOrNull(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : new Date(time).toISOString();
}

/**
 * Reads either a Mizen backup file or the recipe list the Mizen app returns from `/api/recipes`
 * (a plain array of saved recipes). Entries that cannot be saved are set aside with a reason.
 */
export function parseLibraryFile(content: unknown): ParsedLibrary {
  let entries: unknown;
  if (Array.isArray(content)) {
    entries = content;
  } else if (content && typeof content === "object") {
    const file = content as Partial<LibraryFile>;
    if (file.format !== undefined && file.format !== LIBRARY_FORMAT) {
      throw new Error(`This is not a Mizen library file (format "${String(file.format)}").`);
    }
    if (typeof file.version === "number" && file.version > LIBRARY_VERSION) {
      throw new Error(
        `This backup was made by a newer version of Mizen (file version ${file.version}). Update Mizen and try again.`
      );
    }
    entries = file.recipes;
  }
  if (!Array.isArray(entries)) {
    throw new Error(
      'Expected a Mizen backup file or a list of saved recipes, but found neither. The file should be JSON with a "recipes" list, or a JSON list.'
    );
  }

  const recipes: RecipeImport[] = [];
  const invalid: InvalidEntry[] = [];
  const seen = new Set<string>();
  let duplicatesInFile = 0;

  entries.forEach((entry, index) => {
    const record = (entry ?? {}) as Record<string, unknown>;
    const recipe = record.recipe as ParsedRecipe | undefined;
    const title = typeof recipe?.title === "string" ? recipe.title : undefined;

    // The app can save a recipe with little more than a title, and a backup must bring back
    // everything the library held. So only entries that cannot be shown at all are set aside.
    if (!recipe || typeof recipe !== "object") {
      invalid.push({ index, reason: "The entry has no recipe." });
      return;
    }
    if (!title?.trim()) {
      invalid.push({ index, reason: "The recipe has no title." });
      return;
    }
    if (record.id !== undefined && (typeof record.id !== "string" || !isRecipeId(record.id))) {
      invalid.push({ index, title, reason: "The recipe ID is not valid." });
      return;
    }

    const slug =
      typeof record.slug === "string" && record.slug.trim() ? record.slug.trim() : undefined;
    const id =
      (record.id as string | undefined)?.toLowerCase() ?? derivedRecipeId([slug ?? null, recipe]);
    if (seen.has(id)) {
      duplicatesInFile += 1;
      return;
    }
    seen.add(id);

    const revision = Number(record.revision);
    recipes.push({
      id,
      slug: slug ?? newRecipeSlug(recipe.title),
      recipe,
      source_url:
        typeof record.source_url === "string" && record.source_url
          ? record.source_url
          : (recipe.sourceUrl ?? null),
      is_favorite: record.is_favorite === true,
      revision: Number.isInteger(revision) && revision > 0 ? revision : 1,
      created_at: isoOrNull(record.created_at),
      updated_at: isoOrNull(record.updated_at),
    });
  });

  return { recipes, invalid, duplicatesInFile };
}

export interface ImportReport {
  dryRun: boolean;
  imported: number;
  skipped: number;
  invalid: InvalidEntry[];
}

/**
 * Adds the recipes from a backup or export to the library. Recipes already in the database are
 * skipped, so it is safe to run more than once. With `dryRun`, nothing is written.
 */
export async function importLibrary(
  store: RecipeStore,
  content: unknown,
  options: { dryRun: boolean }
): Promise<ImportReport> {
  const parsed = parseLibraryFile(content);
  const result = await store.importAll(parsed.recipes, options);
  return {
    dryRun: options.dryRun,
    imported: result.imported.length,
    skipped: result.skipped.length + parsed.duplicatesInFile,
    invalid: parsed.invalid,
  };
}
