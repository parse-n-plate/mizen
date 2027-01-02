import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import type { ParsedRecipe } from "@/lib/types";
import { importLibrary } from "../library";
import { RecipeOperations } from "../operations";
import { createMizenMcpServer } from "../server";
import { RecipeStore } from "../store";
import { addUser, openPglite, type PgliteDb } from "../testing/pglite";
import { SAMPLE_IDS, SAMPLE_LIBRARY } from "../testing/sample-library";

let db: PgliteDb;
let userId: string;
let otherUserId: string;
let client: Client;

interface ToolReply {
  isError: boolean;
  data: Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
}

async function call(name: string, args: Record<string, unknown>): Promise<ToolReply> {
  const result = await client.callTool({ name, arguments: args });
  const content = result.content as Array<{ type: string; text: string }>;
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(content[0].text);
  } catch {
    data = { text: content[0].text };
  }
  if (!result.isError) expect(result.structuredContent).toEqual(data);
  return { isError: result.isError === true, data };
}

async function storedRecipe(id: string) {
  const { rows } = await db.query<{ recipe: ParsedRecipe; revision: number; slug: string }>(
    "select recipe, revision, slug from public.recipes where id = $1",
    [id]
  );
  return rows[0];
}

/** The same statement the Mizen app runs when someone saves an edit in the UI. */
async function editInApp(id: string, recipe: ParsedRecipe) {
  await db.query(
    "update public.recipes set recipe = $1::jsonb, updated_at = $2 where id = $3 and user_id = $4",
    [JSON.stringify(recipe), new Date().toISOString(), id, userId]
  );
}

beforeAll(async () => {
  db = await openPglite();
  userId = await addUser(db, "cook@example.com");
  otherUserId = await addUser(db, "someone-else@example.com");

  const operations = new RecipeOperations(new RecipeStore(db, userId), "http://localhost:3000/");
  const server = createMizenMcpServer(operations);
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: "test-agent", version: "1.0.0" });
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
}, 30_000);

beforeEach(async () => {
  await db.query("delete from public.recipes");
  await importLibrary(new RecipeStore(db, userId), SAMPLE_LIBRARY, { dryRun: false });
});

afterAll(async () => {
  await client.close();
  await db.close();
});

describe("tool discovery", () => {
  it("lists the four recipe tools with input and output schemas", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual([
      "create_recipe",
      "get_recipe",
      "search_recipes",
      "update_recipe",
    ]);
    for (const tool of tools) {
      expect(tool.description).toBeTruthy();
      expect(tool.inputSchema.type).toBe("object");
      expect(tool.outputSchema?.type).toBe("object");
    }

    const create = tools.find((tool) => tool.name === "create_recipe")!;
    expect(create.inputSchema.required).toEqual(["title", "ingredients", "steps"]);
    expect(create.description).toContain("Example input");

    const update = tools.find((tool) => tool.name === "update_recipe")!;
    expect(update.inputSchema.required).toEqual(["recipe_id", "expected_revision", "changes"]);

    const readOnly = tools.filter((tool) => tool.annotations?.readOnlyHint).map((t) => t.name);
    expect(readOnly.sort()).toEqual(["get_recipe", "search_recipes"]);
  });

  it("tells agents how to use the library", () => {
    expect(client.getInstructions()).toContain("ask which one");
  });
});

describe("search_recipes", () => {
  it("finds recipes by title, ignoring case", async () => {
    const { data } = await call("search_recipes", { query: "LEMON olive", field: "title" });
    expect(data.recipes.map((r: { id: string }) => r.id)).toEqual([SAMPLE_IDS.cake]);
    expect(data.total_matches).toBe(1);
  });

  it("finds recipes by ingredient and returns the matching lines", async () => {
    const { data } = await call("search_recipes", { query: "Chickpeas", field: "ingredient" });
    expect(data.recipes).toHaveLength(1);
    expect(data.recipes[0]).toMatchObject({
      id: SAMPLE_IDS.stew,
      title: "Smoky Chickpea Stew",
      matching_ingredients: ["2 cans chickpeas, drained"],
      url: "http://localhost:3000/r/smoky-chickpea-stew-a1b2c3d4",
    });
  });

  it("searches titles and ingredients by default", async () => {
    const { data } = await call("search_recipes", { query: "olive oil" });
    expect(data.recipes.map((r: { id: string }) => r.id).sort()).toEqual(
      [SAMPLE_IDS.stew, SAMPLE_IDS.cake].sort()
    );
  });

  it("matches words spread across the title and ingredients, and ingredient notes", async () => {
    const spread = await call("search_recipes", { query: "stew paprika" });
    expect(spread.data.recipes.map((r: { id: string }) => r.id)).toEqual([SAMPLE_IDS.stew]);
    expect(spread.data.recipes[0].matching_ingredients).toEqual(["1 tbsp smoked paprika"]);

    const note = await call("search_recipes", { query: "zested", field: "ingredient" });
    expect(note.data.recipes.map((r: { id: string }) => r.id)).toEqual([SAMPLE_IDS.cake]);
  });

  it("does not match an ingredient when asked for titles only", async () => {
    const { data } = await call("search_recipes", { query: "paprika", field: "title" });
    expect(data).toEqual({ recipes: [], total_matches: 0 });
  });

  it("returns an empty list when nothing matches", async () => {
    const { isError, data } = await call("search_recipes", { query: "durian" });
    expect(isError).toBe(false);
    expect(data).toEqual({ recipes: [], total_matches: 0 });
  });

  it("returns every recipe sharing a title so the agent can ask which one", async () => {
    const { data } = await call("search_recipes", { query: "pancakes" });
    expect(data.recipes.map((r: { id: string }) => r.id).sort()).toEqual(
      [SAMPLE_IDS.pancakesA, SAMPLE_IDS.pancakesB].sort()
    );
    expect(new Set(data.recipes.map((r: { title: string }) => r.title))).toEqual(
      new Set(["Pancakes"])
    );
  });

  it("limits results and reports the full count", async () => {
    const { data } = await call("search_recipes", { query: "", limit: 2 });
    expect(data.recipes).toHaveLength(2);
    expect(data.total_matches).toBe(4);
  });

  it("rejects a limit above the maximum", async () => {
    const { isError, data } = await call("search_recipes", { query: "x", limit: 500 });
    expect(isError).toBe(true);
    expect(data.text).toContain("Input validation error");
  });

  it("never returns another person's recipes", async () => {
    await db.query(
      "insert into public.recipes (user_id, slug, recipe) values ($1, 'secret-1', $2::jsonb)",
      [otherUserId, JSON.stringify({ ...SAMPLE_LIBRARY[0].recipe, title: "Secret Chickpea Dip" })]
    );
    const { data } = await call("search_recipes", { query: "chickpea" });
    expect(data.recipes.map((r: { title: string }) => r.title)).toEqual(["Smoky Chickpea Stew"]);
  });
});

describe("get_recipe", () => {
  it("returns the full recipe with ordered ingredients, steps, and a revision", async () => {
    const { data } = await call("get_recipe", { recipe_id: SAMPLE_IDS.stew });
    expect(data).toMatchObject({
      id: SAMPLE_IDS.stew,
      revision: 1,
      title: "Smoky Chickpea Stew",
      servings: 4,
      source_url: "https://example.com/smoky-chickpea-stew",
    });
    expect(data.ingredients[0]).toEqual({ ingredient: "olive oil", amount: "3", units: "tbsp" });
    expect(data.ingredients[4]).toEqual({ ingredient: "salt", amount: "to taste", units: "" });
    expect(data.steps.map((s: { number: number }) => s.number)).toEqual([1, 2, 3]);
    expect(data.steps[1].detail).toContain("Simmer for 20 minutes");
  });

  it("labels ingredient groups when a recipe has more than one", async () => {
    const { data } = await call("get_recipe", { recipe_id: SAMPLE_IDS.cake });
    expect(data.ingredients.map((i: { group: string }) => i.group)).toEqual([
      "Cake",
      "Cake",
      "Cake",
      "Glaze",
    ]);
  });

  it("does not change the recipe", async () => {
    const before = await storedRecipe(SAMPLE_IDS.stew);
    await call("get_recipe", { recipe_id: SAMPLE_IDS.stew });
    await call("search_recipes", { query: "oil" });
    expect(await storedRecipe(SAMPLE_IDS.stew)).toEqual(before);
  });

  it("returns not_found for an unknown or malformed ID", async () => {
    for (const recipe_id of ["99999999-9999-4999-8999-999999999999", "pancakes"]) {
      const { isError, data } = await call("get_recipe", { recipe_id });
      expect(isError).toBe(true);
      expect(data.error.code).toBe("not_found");
    }
  });
});

describe("create_recipe", () => {
  const input = {
    title: "Garlic Rice",
    servings: 2,
    ingredients: [
      { amount: "1", units: "cup", ingredient: "rice" },
      { amount: "to taste", ingredient: "salt" },
      {
        amount: "3",
        units: "cloves",
        ingredient: "garlic",
        description: "minced",
        group: "Topping",
      },
    ],
    steps: ["Cook the rice.", { title: "Finish", detail: "Fry the garlic and spoon it over." }],
  };

  it("saves a recipe the Mizen app can open, with distinct ingredient and step fields", async () => {
    const { isError, data } = await call("create_recipe", input);
    expect(isError).toBe(false);
    expect(data.revision).toBe(1);
    expect(data.url).toMatch(/^http:\/\/localhost:3000\/r\/garlic-rice-[0-9a-f]{8}$/);

    const stored = await storedRecipe(data.id);
    expect(stored.recipe).toEqual({
      title: "Garlic Rice",
      servings: 2,
      ingredients: [
        {
          groupName: "Main",
          ingredients: [
            { amount: "1", units: "cup", ingredient: "rice" },
            { amount: "to taste", units: "", ingredient: "salt" },
          ],
        },
        {
          groupName: "Topping",
          ingredients: [
            { amount: "3", units: "cloves", ingredient: "garlic", description: "minced" },
          ],
        },
      ],
      instructions: [
        { title: "", detail: "Cook the rice." },
        { title: "Finish", detail: "Fry the garlic and spoon it over." },
      ],
    });

    const found = await call("search_recipes", { query: "garlic rice" });
    expect(found.data.recipes[0].id).toBe(data.id);
  });

  it("allows two recipes with the same title and gives each its own ID", async () => {
    const first = await call("create_recipe", input);
    const second = await call("create_recipe", input);
    expect(first.data.id).not.toBe(second.data.id);
  });

  it.each([
    ["no steps", { ...input, steps: [] }],
    ["no ingredients", { ...input, ingredients: [] }],
    ["a blank title", { ...input, title: "   " }],
    ["a missing title", { ingredients: input.ingredients, steps: input.steps }],
    ["an ingredient without a name", { ...input, ingredients: [{ amount: "1" }] }],
  ])("rejects %s without saving anything", async (_label, bad) => {
    const { isError, data } = await call("create_recipe", bad);
    expect(isError).toBe(true);
    expect(data.text).toContain("Input validation error");
    const { rows } = await db.query("select 1 from public.recipes where user_id = $1", [userId]);
    expect(rows).toHaveLength(4);
  });
});

describe("update_recipe", () => {
  it("changes only the supplied fields and returns the updated recipe", async () => {
    const before = await storedRecipe(SAMPLE_IDS.stew);
    const { isError, data } = await call("update_recipe", {
      recipe_id: SAMPLE_IDS.stew,
      expected_revision: 1,
      changes: { title: "Smoky Chickpea Stew (weeknight)", servings: 6 },
    });
    expect(isError).toBe(false);
    expect(data).toMatchObject({
      id: SAMPLE_IDS.stew,
      revision: 2,
      title: "Smoky Chickpea Stew (weeknight)",
      servings: 6,
    });

    const after = await storedRecipe(SAMPLE_IDS.stew);
    expect(after.slug).toBe(before.slug);
    expect(after.recipe).toEqual({
      ...before.recipe,
      title: "Smoky Chickpea Stew (weeknight)",
      servings: 6,
    });
  });

  it("replaces the step list as a whole and keeps timers on unchanged steps", async () => {
    const current = (await call("get_recipe", { recipe_id: SAMPLE_IDS.stew })).data;
    const steps = current.steps.map((step: { detail: string }) => step.detail);
    steps[1] = "Add the chickpeas, paprika, and 3 cups of water. Simmer for 25 minutes.";

    const { data } = await call("update_recipe", {
      recipe_id: SAMPLE_IDS.stew,
      expected_revision: current.revision,
      changes: { steps },
    });
    expect(data.steps).toHaveLength(3);
    expect(data.steps[1].detail).toContain("25 minutes");

    const { recipe } = await storedRecipe(SAMPLE_IDS.stew);
    expect(recipe.instructions[0].timers).toEqual([{ text: "8 minutes", seconds: 480 }]);
    expect(recipe.instructions[0].title).toBe("Soften the onion");
    expect(recipe.instructions[1].timeMinutes).toBeUndefined();
  });

  it("replaces the ingredient list as a whole and keeps substitutions on unchanged names", async () => {
    const current = (await call("get_recipe", { recipe_id: SAMPLE_IDS.stew })).data;
    const ingredients = current.ingredients
      .filter((item: { ingredient: string }) => item.ingredient !== "salt")
      .map((item: { ingredient: string; amount: string }) =>
        item.ingredient === "olive oil" ? { ...item, amount: "2" } : item
      );

    const { data } = await call("update_recipe", {
      recipe_id: SAMPLE_IDS.stew,
      expected_revision: current.revision,
      changes: { ingredients },
    });
    expect(data.ingredients.map((i: { ingredient: string }) => i.ingredient)).toEqual([
      "olive oil",
      "yellow onion",
      "chickpeas",
      "smoked paprika",
    ]);
    expect(data.ingredients[0].amount).toBe("2");

    const { recipe } = await storedRecipe(SAMPLE_IDS.stew);
    expect(recipe.ingredients[0].ingredients[2].substitutions).toEqual(["white beans"]);
  });

  it("accepts get_recipe output sent straight back, without changing the content", async () => {
    for (const id of [SAMPLE_IDS.stew, SAMPLE_IDS.cake]) {
      const before = await storedRecipe(id);
      const read = (await call("get_recipe", { recipe_id: id })).data;
      const { isError, data } = await call("update_recipe", {
        recipe_id: id,
        expected_revision: read.revision,
        changes: { ingredients: read.ingredients, steps: read.steps },
      });
      expect(isError).toBe(false);
      expect(data.ingredients).toEqual(read.ingredients);
      expect(data.steps).toEqual(read.steps);
      expect((await storedRecipe(id)).recipe).toEqual(before.recipe);
    }
  });

  it("rejects fields it does not know instead of dropping them", async () => {
    const { isError, data } = await call("update_recipe", {
      recipe_id: SAMPLE_IDS.stew,
      expected_revision: 1,
      changes: { title: "Renamed", instructions: ["Do it."] },
    });
    expect(isError).toBe(true);
    expect(data.text).toContain("Input validation error");
    expect((await storedRecipe(SAMPLE_IDS.stew)).recipe.title).toBe("Smoky Chickpea Stew");
  });

  it("only accepts web links as a source", async () => {
    const bad = await call("update_recipe", {
      recipe_id: SAMPLE_IDS.cake,
      expected_revision: 1,
      changes: { source_url: "javascript:alert(1)" },
    });
    expect(bad.isError).toBe(true);

    const good = await call("update_recipe", {
      recipe_id: SAMPLE_IDS.cake,
      expected_revision: 1,
      changes: { source_url: "https://example.com/cake" },
    });
    expect(good.data.source_url).toBe("https://example.com/cake");
    const { rows } = await db.query<{ source_url: string }>(
      "select source_url from public.recipes where id = $1",
      [SAMPLE_IDS.cake]
    );
    expect(rows[0].source_url).toBe("https://example.com/cake");
  });

  it("keeps the saved source link when an edit does not mention it", async () => {
    await db.query("update public.recipes set recipe = recipe - 'sourceUrl' where id = $1", [
      SAMPLE_IDS.stew,
    ]);
    const read = (await call("get_recipe", { recipe_id: SAMPLE_IDS.stew })).data;
    await call("update_recipe", {
      recipe_id: SAMPLE_IDS.stew,
      expected_revision: read.revision,
      changes: { servings: 5 },
    });
    const { rows } = await db.query<{ source_url: string }>(
      "select source_url from public.recipes where id = $1",
      [SAMPLE_IDS.stew]
    );
    expect(rows[0].source_url).toBe("https://example.com/smoky-chickpea-stew");
  });

  it("clears an optional field when given null", async () => {
    const { data } = await call("update_recipe", {
      recipe_id: SAMPLE_IDS.stew,
      expected_revision: 1,
      changes: { summary: null },
    });
    expect(data.summary).toBeUndefined();
  });

  it("rejects a stale revision and saves nothing", async () => {
    await call("update_recipe", {
      recipe_id: SAMPLE_IDS.stew,
      expected_revision: 1,
      changes: { servings: 6 },
    });
    const before = await storedRecipe(SAMPLE_IDS.stew);

    const { isError, data } = await call("update_recipe", {
      recipe_id: SAMPLE_IDS.stew,
      expected_revision: 1,
      changes: { servings: 12 },
    });
    expect(isError).toBe(true);
    expect(data.error).toMatchObject({ code: "revision_conflict", current_revision: 2 });
    expect(await storedRecipe(SAMPLE_IDS.stew)).toEqual(before);
  });

  it("lets only one of two edits based on the same revision succeed", async () => {
    const edits = await Promise.all(
      [5, 7].map((servings) =>
        call("update_recipe", {
          recipe_id: SAMPLE_IDS.stew,
          expected_revision: 1,
          changes: { servings },
        })
      )
    );
    expect(edits.filter((edit) => !edit.isError)).toHaveLength(1);
    const failed = edits.find((edit) => edit.isError)!;
    expect(failed.data.error.code).toBe("revision_conflict");
    expect((await storedRecipe(SAMPLE_IDS.stew)).revision).toBe(2);
  });

  it("returns not_found for an unknown ID", async () => {
    const { isError, data } = await call("update_recipe", {
      recipe_id: "99999999-9999-4999-8999-999999999999",
      expected_revision: 1,
      changes: { servings: 2 },
    });
    expect(isError).toBe(true);
    expect(data.error.code).toBe("not_found");
  });

  it("returns a validation error for empty changes or an emptied list", async () => {
    const empty = await call("update_recipe", {
      recipe_id: SAMPLE_IDS.stew,
      expected_revision: 1,
      changes: {},
    });
    expect(empty.isError).toBe(true);
    expect(empty.data.error.code).toBe("validation_error");

    const noSteps = await call("update_recipe", {
      recipe_id: SAMPLE_IDS.stew,
      expected_revision: 1,
      changes: { steps: [] },
    });
    expect(noSteps.isError).toBe(true);
    expect(noSteps.data.text).toContain("Input validation error");
    expect((await storedRecipe(SAMPLE_IDS.stew)).revision).toBe(1);
  });

  it("cannot edit another person's recipe", async () => {
    const { rows } = await db.query<{ id: string }>(
      "insert into public.recipes (user_id, slug, recipe) values ($1, 'theirs-1', $2::jsonb) returning id",
      [otherUserId, JSON.stringify(SAMPLE_LIBRARY[1].recipe)]
    );
    const { isError, data } = await call("update_recipe", {
      recipe_id: rows[0].id,
      expected_revision: 1,
      changes: { title: "Mine now" },
    });
    expect(isError).toBe(true);
    expect(data.error.code).toBe("not_found");
    expect((await storedRecipe(rows[0].id)).recipe.title).toBe("Lemon Olive Oil Cake");
  });
});

describe("recipes saved in older shapes", () => {
  const legacy = {
    title: "Old Import",
    servings: "4 servings",
    ingredients: [
      {
        groupName: "",
        ingredients: [
          { amount: 2, units: "cups", name: "rice" },
          "a pinch of salt",
          { amount: "1" },
        ],
      },
    ],
    instructions: ["Rinse the rice.", { text: "Boil for 12 minutes." }, { title: "", detail: "" }],
  };

  async function insertLegacy() {
    const { rows } = await db.query<{ id: string }>(
      "insert into public.recipes (user_id, slug, recipe) values ($1, 'old-import', $2::jsonb) returning id",
      [userId, JSON.stringify(legacy)]
    );
    return rows[0].id;
  }

  it("reads them in the current shape", async () => {
    const { isError, data } = await call("get_recipe", { recipe_id: await insertLegacy() });
    expect(isError).toBe(false);
    expect(data.ingredients).toEqual([
      { ingredient: "rice", amount: "2", units: "cups" },
      { ingredient: "a pinch of salt", amount: "", units: "" },
    ]);
    expect(data.steps).toEqual([
      { number: 1, detail: "Rinse the rice." },
      { number: 2, detail: "Boil for 12 minutes." },
    ]);
    expect(data.servings).toBeUndefined();
  });

  it("reports an edit as saved, and can send the read lists back", async () => {
    const id = await insertLegacy();
    const read = (await call("get_recipe", { recipe_id: id })).data;
    const renamed = await call("update_recipe", {
      recipe_id: id,
      expected_revision: read.revision,
      changes: { title: "Old Import, renamed" },
    });
    expect(renamed.isError).toBe(false);
    expect(renamed.data).toMatchObject({ title: "Old Import, renamed", revision: 2 });

    const resent = await call("update_recipe", {
      recipe_id: id,
      expected_revision: 2,
      changes: { ingredients: read.ingredients, steps: read.steps },
    });
    expect(resent.isError).toBe(false);
    expect(resent.data.ingredients).toEqual(read.ingredients);
  });
});

describe("one record shared with the Mizen app", () => {
  it("shows an edit made in the app on the next read, under the same ID", async () => {
    const created = (
      await call("create_recipe", {
        title: "Family Dumplings",
        ingredients: [{ amount: "2", units: "cups", ingredient: "flour" }],
        steps: ["Mix, fill, and fold."],
      })
    ).data;

    const { recipe } = await storedRecipe(created.id);
    recipe.ingredients[0].ingredients[0].amount = "3";
    await editInApp(created.id, recipe);

    const read = (await call("get_recipe", { recipe_id: created.id })).data;
    expect(read.id).toBe(created.id);
    expect(read.ingredients[0].amount).toBe("3");
    expect(read.revision).toBe(2);

    // An agent still holding the old revision is told to reread.
    const stale = await call("update_recipe", {
      recipe_id: created.id,
      expected_revision: created.revision,
      changes: { servings: 4 },
    });
    expect(stale.data.error.code).toBe("revision_conflict");

    const fresh = await call("update_recipe", {
      recipe_id: created.id,
      expected_revision: read.revision,
      changes: { servings: 4 },
    });
    expect(fresh.data).toMatchObject({ id: created.id, revision: 3, servings: 4 });

    const { rows } = await db.query(
      "select 1 from public.recipes where recipe->>'title' = 'Family Dumplings'"
    );
    expect(rows).toHaveLength(1);
  });

  it("does not count a favorite toggle as a recipe change", async () => {
    await db.query(
      "update public.recipes set is_favorite = true, updated_at = now() where id = $1",
      [SAMPLE_IDS.cake]
    );
    expect((await storedRecipe(SAMPLE_IDS.cake)).revision).toBe(1);
  });
});
