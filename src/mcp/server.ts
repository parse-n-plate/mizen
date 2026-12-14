import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { RecipeToolError } from "./errors";
import { DEFAULT_SEARCH_LIMIT, MAX_SEARCH_LIMIT, type RecipeOperations } from "./operations";
import { CreateRecipeInputShape, RecipeChangesSchema, RecipeOutputShape } from "./recipe-format";

const INSTRUCTIONS = `Mizen is the user's own recipe library. These tools read and change the same saved recipes the user sees in the Mizen app.

- Find recipes with search_recipes, then read one with get_recipe. Recipe IDs are stable; titles can repeat.
- For cooking help (walking through steps, "how much oil?"), read the recipe with get_recipe and answer from it. Do not change the recipe unless the user asks.
- Before editing, if more than one recipe could be the one the user means, show the matches and ask which one. Never guess.
- To edit, call get_recipe first, then update_recipe with that recipe's ID and revision. If the result is a revision_conflict, read the recipe again before proposing another edit.
- When saving a recipe, use the user's own amounts and wording. If the title, ingredients, or steps are missing, ask for them instead of inventing them.
- The server never opens web pages. To save a recipe from a link, read the page yourself and pass the ingredients and steps to create_recipe, or ask the user to paste the recipe text.`;

const CREATE_EXAMPLE = {
  title: "Lemon Chickpea Salad",
  servings: 2,
  ingredients: [
    { amount: "1", units: "can", ingredient: "chickpeas", description: "drained and rinsed" },
    { amount: "2", units: "tbsp", ingredient: "olive oil" },
    { amount: "½", ingredient: "lemon", description: "juiced" },
    { amount: "to taste", ingredient: "salt" },
  ],
  steps: [
    "Whisk the olive oil, lemon juice, and salt in a bowl.",
    { title: "Toss", detail: "Add the chickpeas and toss until coated." },
  ],
};

function success(data: Record<string, unknown>): CallToolResult {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
  };
}

function failure(err: unknown): CallToolResult {
  if (err instanceof RecipeToolError) {
    const error = { code: err.code, message: err.message, ...err.details };
    return { isError: true, content: [{ type: "text", text: JSON.stringify({ error }, null, 2) }] };
  }
  // Diagnostics go to stderr; stdout carries MCP messages only.
  console.error("[mizen-mcp] tool failed:", err);
  const error = {
    code: "internal_error",
    message: "The recipe library could not be reached. Nothing was changed.",
  };
  return { isError: true, content: [{ type: "text", text: JSON.stringify({ error }, null, 2) }] };
}

async function respond(work: () => Promise<Record<string, unknown>>): Promise<CallToolResult> {
  try {
    return success(await work());
  } catch (err) {
    return failure(err);
  }
}

/** Registers the recipe tools. Works the same over any transport. */
export function createMizenMcpServer(operations: RecipeOperations, version = "0.1.0"): McpServer {
  const server = new McpServer({ name: "mizen", version }, { instructions: INSTRUCTIONS });

  server.registerTool(
    "search_recipes",
    {
      title: "Search recipes",
      description:
        "Find saved recipes by title or ingredient. Matching ignores case. Returns recipe IDs, titles, and the ingredient lines that matched; an empty list means nothing matched. Pass an empty query to list the most recently changed recipes. Does not change anything.",
      inputSchema: {
        query: z
          .string()
          .describe('Words to look for, e.g. "chickpeas" or "lemon cake". All words must match.'),
        field: z
          .enum(["title", "ingredient", "any"])
          .optional()
          .describe('Where to look. Defaults to "any" (title or ingredient).'),
        limit: z
          .number()
          .int()
          .min(1)
          .max(MAX_SEARCH_LIMIT)
          .optional()
          .describe(`Most recipes to return. Defaults to ${DEFAULT_SEARCH_LIMIT}.`),
      },
      outputSchema: {
        recipes: z.array(
          z.object({
            id: z.string(),
            title: z.string(),
            matching_ingredients: z.array(z.string()),
            revision: z.number().int(),
            updated_at: z.string(),
            url: z.string().optional(),
          })
        ),
        total_matches: z
          .number()
          .int()
          .describe("How many recipes matched, which can be more than the number returned."),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ query, field, limit }) =>
      respond(async () => ({ ...(await operations.search(query, field, limit)) }))
  );

  server.registerTool(
    "get_recipe",
    {
      title: "Get recipe",
      description:
        "Read one saved recipe in full: ingredients with amounts, ordered steps, and its current revision. Use it to answer cooking and quantity questions. Does not change anything. Returns a not_found error for an unknown ID.",
      inputSchema: {
        recipe_id: z.string().describe("Recipe ID from search_recipes or create_recipe."),
      },
      outputSchema: RecipeOutputShape,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ recipe_id }) => respond(() => operations.get(recipe_id))
  );

  server.registerTool(
    "create_recipe",
    {
      title: "Create recipe",
      description: `Save a new recipe to the library. Requires a title, the ordered ingredients, and the ordered steps; ask the user for anything missing rather than inventing it. Pass the recipe content itself, never a link for the server to open. Returns the saved recipe with its ID and revision.\n\nExample input:\n${JSON.stringify(CREATE_EXAMPLE, null, 2)}`,
      inputSchema: CreateRecipeInputShape,
      outputSchema: RecipeOutputShape,
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    (input) => respond(() => operations.create(input))
  );

  server.registerTool(
    "update_recipe",
    {
      title: "Update recipe",
      description:
        "Change an existing recipe. Only the fields in `changes` are changed; an ingredient or step list replaces the whole stored list, so send it complete. `expected_revision` must be the revision from the latest get_recipe; if the recipe changed since then, nothing is saved and a revision_conflict error is returned. Returns the updated recipe.",
      inputSchema: {
        recipe_id: z.string().describe("ID of the recipe to change."),
        expected_revision: z
          .number()
          .int()
          .describe("The revision returned by the latest get_recipe for this recipe."),
        changes: RecipeChangesSchema,
      },
      outputSchema: RecipeOutputShape,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    ({ recipe_id, expected_revision, changes }) =>
      respond(() => operations.update(recipe_id, expected_revision, changes))
  );

  return server;
}
