import { z } from "zod";
import type { Ingredient, IngredientGroup, InstructionStep, ParsedRecipe } from "@/lib/types";
import { MAX_RECIPE_TITLE_LENGTH } from "@/lib/recipes/validation";

/**
 * The recipe shape agents read and write. It is a flat, ordered view of the record the Mizen app
 * stores (`ParsedRecipe`): ingredients carry an optional `group` instead of being nested, and
 * steps are a plain ordered list.
 */

const DEFAULT_GROUP = "Main";

export const IngredientInputSchema = z.object({
  ingredient: z.string().trim().min(1).describe('Ingredient name, e.g. "olive oil".'),
  amount: z
    .string()
    .trim()
    .optional()
    .describe(
      'Quantity exactly as the user gave it, e.g. "2", "½", "1-2", or "to taste". Leave out when none was given. Never invent one.'
    ),
  units: z.string().trim().optional().describe('Unit for the amount, e.g. "cups", "g", "tbsp".'),
  description: z
    .string()
    .trim()
    .optional()
    .describe('Preparation or other notes, e.g. "finely chopped" or "room temperature".'),
  group: z
    .string()
    .trim()
    .optional()
    .describe(
      'Section this ingredient belongs to, e.g. "Sauce". Leave out for recipes with one ingredient list.'
    ),
});

export const StepInputSchema = z.union([
  z.string().trim().min(1).describe("The full instruction for this step."),
  z.object({
    detail: z.string().trim().min(1).describe("The full instruction for this step."),
    title: z.string().trim().optional().describe('Short label for the step, e.g. "Sear".'),
    tip: z.string().trim().optional().describe("Optional tip shown with the step."),
  }),
]);

const titleSchema = z
  .string()
  .trim()
  .min(1)
  .max(MAX_RECIPE_TITLE_LENGTH)
  .describe("Name of the dish.");
const ingredientsSchema = z
  .array(IngredientInputSchema)
  .min(1)
  .describe("Every ingredient, in the order the recipe lists them.");
const stepsSchema = z.array(StepInputSchema).min(1).describe("Every cooking step, in order.");
const summarySchema = z.string().trim().describe("One or two sentences about the dish.");
const servingsSchema = z.number().positive().describe("Number of servings the recipe makes.");
const prepSchema = z.number().nonnegative().describe("Hands-on prep time in minutes.");
const cookSchema = z.number().nonnegative().describe("Cooking time in minutes.");
const sourceUrlSchema = z
  .string()
  .trim()
  .url()
  .refine((value) => /^https?:\/\//i.test(value), "Must be an http or https link.")
  .describe("Where the recipe came from. Saved for reference only; the server never opens it.");

export const CreateRecipeInputShape = {
  title: titleSchema,
  ingredients: ingredientsSchema,
  steps: stepsSchema,
  summary: summarySchema.optional(),
  servings: servingsSchema.optional(),
  prep_time_minutes: prepSchema.optional(),
  cook_time_minutes: cookSchema.optional(),
  source_url: sourceUrlSchema.optional(),
};
export const CreateRecipeInputSchema = z.object(CreateRecipeInputShape);
export type CreateRecipeInput = z.infer<typeof CreateRecipeInputSchema>;

export const RecipeChangesSchema = z
  .object({
    title: titleSchema.optional(),
    ingredients: ingredientsSchema
      .optional()
      .describe(
        "Replaces the whole ingredient list. Send every ingredient, including unchanged ones."
      ),
    steps: stepsSchema
      .optional()
      .describe("Replaces the whole step list. Send every step, including unchanged ones."),
    summary: summarySchema.nullable().optional(),
    servings: servingsSchema.nullable().optional(),
    prep_time_minutes: prepSchema.nullable().optional(),
    cook_time_minutes: cookSchema.nullable().optional(),
    source_url: sourceUrlSchema.nullable().optional(),
  })
  .strict()
  .describe(
    "Only the fields to change. Fields left out stay as they are. Pass null to clear an optional field."
  );
export type RecipeChanges = z.infer<typeof RecipeChangesSchema>;

export const RecipeOutputShape = {
  id: z.string().describe("Stable recipe ID. Use it for get_recipe and update_recipe."),
  revision: z
    .number()
    .int()
    .describe("Goes up each time the recipe changes. Pass it as expected_revision when editing."),
  title: z.string(),
  summary: z.string().optional(),
  servings: z.number().optional(),
  prep_time_minutes: z.number().optional(),
  cook_time_minutes: z.number().optional(),
  ingredients: z.array(
    z.object({
      ingredient: z.string(),
      amount: z.string(),
      units: z.string(),
      description: z.string().optional(),
      group: z.string().optional(),
    })
  ),
  steps: z.array(
    z.object({
      number: z.number().int(),
      detail: z.string(),
      title: z.string().optional(),
      tip: z.string().optional(),
    })
  ),
  source_url: z.string().optional(),
  url: z.string().optional().describe("Link that opens this recipe in the Mizen app."),
  created_at: z.string(),
  updated_at: z.string(),
};
export const RecipeOutputSchema = z.object(RecipeOutputShape);
export type RecipeOutput = z.infer<typeof RecipeOutputSchema>;

type IngredientInput = z.infer<typeof IngredientInputSchema>;
type StepInput = z.infer<typeof StepInputSchema>;

function normalize(text: string): string {
  return text.trim().toLowerCase();
}

/**
 * Nests a flat ingredient list into Mizen's groups, keeping the supplied order. Details the agent
 * view does not expose (substitutions) carry over from `previous` when the name is unchanged.
 */
export function toIngredientGroups(
  inputs: IngredientInput[],
  previous: IngredientGroup[] = []
): IngredientGroup[] {
  const previousByName = new Map<string, Ingredient>();
  for (const group of previous) {
    for (const item of group?.ingredients ?? []) {
      if (typeof item?.ingredient === "string") {
        previousByName.set(normalize(item.ingredient), item);
      }
    }
  }

  // A recipe with one list keeps that list's stored name when the agent sends no group.
  const fallbackGroup = (previous.length === 1 && previous[0]?.groupName) || DEFAULT_GROUP;

  const groups: IngredientGroup[] = [];
  for (const input of inputs) {
    const groupName = input.group || fallbackGroup;
    let group = groups.find((candidate) => normalize(candidate.groupName) === normalize(groupName));
    if (!group) {
      group = { groupName, ingredients: [] };
      groups.push(group);
    }
    const match = previousByName.get(normalize(input.ingredient));
    group.ingredients.push({
      amount: input.amount ?? "",
      units: input.units ?? "",
      ingredient: input.ingredient,
      ...(input.description ? { description: input.description } : {}),
      ...(match?.substitutions ? { substitutions: match.substitutions } : {}),
    });
  }
  return groups;
}

/**
 * Converts agent steps to Mizen's instruction steps. Details the agent view does not expose
 * (timers, images, linked ingredients) carry over from `previous` when the text is unchanged.
 */
export function toInstructionSteps(
  inputs: StepInput[],
  previous: InstructionStep[] = []
): InstructionStep[] {
  const previousByDetail = new Map<string, InstructionStep>();
  for (const step of previous) {
    if (typeof step?.detail === "string" && step.detail) {
      previousByDetail.set(normalize(step.detail), step);
    }
  }

  return inputs.map((input) => {
    const { detail, title, tip } =
      typeof input === "string" ? { detail: input, title: undefined, tip: undefined } : input;
    const match = previousByDetail.get(normalize(detail));
    return {
      ...(match ?? {}),
      title: title ?? match?.title ?? "",
      detail,
      ...(tip !== undefined ? { tips: tip || undefined } : {}),
    };
  });
}

export function recipeFromCreateInput(input: CreateRecipeInput): ParsedRecipe {
  return {
    title: input.title,
    ...(input.summary ? { summary: input.summary } : {}),
    ...(input.servings !== undefined ? { servings: input.servings } : {}),
    ...(input.prep_time_minutes !== undefined ? { prepTimeMinutes: input.prep_time_minutes } : {}),
    ...(input.cook_time_minutes !== undefined ? { cookTimeMinutes: input.cook_time_minutes } : {}),
    ingredients: toIngredientGroups(input.ingredients),
    instructions: toInstructionSteps(input.steps),
    ...(input.source_url ? { sourceUrl: input.source_url } : {}),
  };
}

/** Applies only the supplied fields to a copy of `current`; everything else is left as stored. */
export function applyRecipeChanges(current: ParsedRecipe, changes: RecipeChanges): ParsedRecipe {
  const next: ParsedRecipe = { ...current };
  const setOptional = <K extends keyof ParsedRecipe>(
    key: K,
    value: ParsedRecipe[K] | null | undefined
  ) => {
    if (value === undefined) return;
    if (value === null || value === "") delete next[key];
    else next[key] = value;
  };

  if (changes.title !== undefined) next.title = changes.title;
  if (changes.ingredients !== undefined) {
    next.ingredients = toIngredientGroups(changes.ingredients, current.ingredients);
  }
  if (changes.steps !== undefined) {
    next.instructions = toInstructionSteps(changes.steps, current.instructions);
  }
  setOptional("summary", changes.summary);
  setOptional("servings", changes.servings);
  setOptional("prepTimeMinutes", changes.prep_time_minutes);
  setOptional("cookTimeMinutes", changes.cook_time_minutes);
  setOptional("sourceUrl", changes.source_url);
  return next;
}

/** Reads a step from a stored recipe, which may hold older shapes (plain strings, `text`). */
function readStep(step: unknown): { detail: string; title?: string; tip?: string } {
  if (typeof step === "string") return { detail: step.trim() };
  const record = (step ?? {}) as Record<string, unknown>;
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const title = text(record.title) || text(record.name);
  const detail = text(record.detail) || text(record.text) || title;
  const tip = text(record.tips);
  return {
    detail,
    ...(title && title !== detail ? { title } : {}),
    ...(tip ? { tip } : {}),
  };
}

export interface FlatIngredient {
  ingredient: string;
  amount: string;
  units: string;
  description?: string;
  group?: string;
}

function text(value: unknown): string {
  if (typeof value === "string") return value.trim();
  return typeof value === "number" ? String(value) : "";
}

/**
 * Flattens stored ingredient groups into one ordered list. Stored recipes can hold older shapes
 * (a plain string, a `name` field, a numeric amount), so every field is read defensively.
 */
export function flattenIngredients(recipe: ParsedRecipe): FlatIngredient[] {
  const groups = Array.isArray(recipe?.ingredients) ? recipe.ingredients : [];
  const firstName = normalize(text(groups[0]?.groupName));
  const showGroups = groups.length > 1 || (firstName !== "" && firstName !== "main");

  const flat: FlatIngredient[] = [];
  for (const group of groups) {
    const groupName = text(group?.groupName);
    for (const raw of Array.isArray(group?.ingredients) ? group.ingredients : []) {
      const item = (typeof raw === "string" ? { ingredient: raw } : (raw ?? {})) as Record<
        string,
        unknown
      >;
      const ingredient = text(item.ingredient) || text(item.name);
      if (!ingredient) continue;
      const description = text(item.description);
      flat.push({
        ingredient,
        amount: text(item.amount),
        units: text(item.units),
        ...(description ? { description } : {}),
        ...(showGroups && groupName ? { group: groupName } : {}),
      });
    }
  }
  return flat;
}

/** One readable line per ingredient, e.g. "2 tbsp olive oil". */
export function formatIngredientLine(item: FlatIngredient): string {
  const line = [item.amount, item.units, item.ingredient].filter(Boolean).join(" ");
  return item.description ? `${line}, ${item.description}` : line;
}

export interface StoredRecipe {
  id: string;
  slug: string;
  recipe: ParsedRecipe;
  source_url: string | null;
  revision: number;
  created_at: string;
  updated_at: string;
}

export function toRecipeOutput(row: StoredRecipe, appUrl?: string): RecipeOutput {
  const { recipe } = row;
  const servings = Number(recipe.servings);
  const sourceUrl = row.source_url || recipe.sourceUrl;
  return {
    id: row.id,
    revision: row.revision,
    title: text(recipe.title),
    ...(text(recipe.summary) ? { summary: text(recipe.summary) } : {}),
    ...(Number.isFinite(servings) && servings > 0 ? { servings } : {}),
    ...(typeof recipe.prepTimeMinutes === "number"
      ? { prep_time_minutes: recipe.prepTimeMinutes }
      : {}),
    ...(typeof recipe.cookTimeMinutes === "number"
      ? { cook_time_minutes: recipe.cookTimeMinutes }
      : {}),
    ingredients: flattenIngredients(recipe),
    // Steps with no text are left out, so the list can always be sent back in an edit.
    steps: (Array.isArray(recipe.instructions) ? recipe.instructions : [])
      .map(readStep)
      .filter((step) => step.detail)
      .map((step, index) => ({ number: index + 1, ...step })),
    ...(text(sourceUrl) ? { source_url: text(sourceUrl) } : {}),
    ...(appUrl ? { url: `${appUrl.replace(/\/+$/, "")}/r/${row.slug}` } : {}),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}
