import { afterEach, describe, expect, it, vi } from "vitest";
import { buildBackup, importLibrary, parseLibraryFile } from "../library";
import { RecipeOperations } from "../operations";
import { RecipeStore, resolveLibraryUserId } from "../store";
import { addUser, openPglite, type PgliteDb } from "../testing/pglite";
import { SAMPLE_IDS, SAMPLE_LIBRARY } from "../testing/sample-library";

// Every test starts its own embedded database, which can take several seconds on a busy machine.
vi.setConfig({ testTimeout: 30_000 });

const open: PgliteDb[] = [];

async function freshLibrary(email = "cook@example.com") {
  const db = await openPglite();
  open.push(db);
  const userId = await addUser(db, email);
  const store = new RecipeStore(db, userId);
  return { db, userId, store, operations: new RecipeOperations(store) };
}

afterEach(async () => {
  await Promise.all(open.splice(0).map((db) => db.close()));
});

describe("moving a library from another Mizen", () => {
  it("reports what a dry run would do without writing anything", async () => {
    const { store } = await freshLibrary();
    const report = await importLibrary(store, SAMPLE_LIBRARY, { dryRun: true });
    expect(report).toMatchObject({ dryRun: true, imported: 4, skipped: 0 });
    expect(report.invalid).toEqual([{ index: 4, reason: "The recipe has no title." }]);
    expect(await store.list()).toHaveLength(0);
  });

  it("imports valid recipes with their IDs, links, and favorites", async () => {
    const { store, operations } = await freshLibrary();
    const report = await importLibrary(store, SAMPLE_LIBRARY, { dryRun: false });
    expect(report).toMatchObject({ imported: 4, skipped: 0 });

    const stew = await store.get(SAMPLE_IDS.stew);
    expect(stew).toMatchObject({
      slug: "smoky-chickpea-stew-a1b2c3d4",
      is_favorite: true,
      revision: 1,
      created_at: "2026-03-01T18:00:00.000Z",
      source_url: "https://example.com/smoky-chickpea-stew",
    });
    expect(stew!.recipe).toEqual(SAMPLE_LIBRARY[0].recipe);

    const found = await operations.search("chickpeas", "ingredient");
    expect(found.recipes.map((recipe) => recipe.id)).toEqual([SAMPLE_IDS.stew]);
  });

  it("adds nothing when the same file is imported again", async () => {
    const { store } = await freshLibrary();
    await importLibrary(store, SAMPLE_LIBRARY, { dryRun: false });
    const again = await importLibrary(store, SAMPLE_LIBRARY, { dryRun: false });
    expect(again).toMatchObject({ imported: 0, skipped: 4 });
    expect(await store.list()).toHaveLength(4);
  });

  it("does not overwrite a recipe edited after the first import", async () => {
    const { store, operations } = await freshLibrary();
    await importLibrary(store, SAMPLE_LIBRARY, { dryRun: false });
    await operations.update(SAMPLE_IDS.stew, 1, { servings: 10 });
    await importLibrary(store, SAMPLE_LIBRARY, { dryRun: false });
    expect((await operations.get(SAMPLE_IDS.stew)).servings).toBe(10);
  });

  it("gives entries without an ID a stable one so reruns still skip them", async () => {
    const { store } = await freshLibrary();
    const withoutIds = SAMPLE_LIBRARY.slice(0, 2).map((entry) => ({ recipe: entry.recipe }));
    expect(await importLibrary(store, withoutIds, { dryRun: false })).toMatchObject({
      imported: 2,
    });
    expect(await importLibrary(store, withoutIds, { dryRun: false })).toMatchObject({
      imported: 0,
      skipped: 2,
    });
  });

  it("writes nothing if any insert fails", async () => {
    const { db, store, userId } = await freshLibrary();
    // A cake already exists and titles are forced unique, so the import's first insert (the stew)
    // succeeds and its second (the cake) fails.
    await db.query("create unique index one_title on public.recipes ((recipe->>'title'))");
    await db.query(
      "insert into public.recipes (user_id, slug, recipe) values ($1, 'existing-cake', $2::jsonb)",
      [userId, JSON.stringify(SAMPLE_LIBRARY[1].recipe)]
    );

    await expect(importLibrary(store, SAMPLE_LIBRARY, { dryRun: false })).rejects.toThrow();
    const titles = (await store.list()).map((row) => row.recipe.title);
    expect(titles).toEqual(["Lemon Olive Oil Cake"]);
  });

  it("rejects files that are not a recipe list", () => {
    expect(() => parseLibraryFile({ hello: "world" })).toThrow(/Mizen backup file/);
    expect(() => parseLibraryFile({ format: "other", recipes: [] })).toThrow(/not a Mizen library/);
    expect(() => parseLibraryFile({ format: "mizen-library", version: 99, recipes: [] })).toThrow(
      /newer version/
    );
  });
});

describe("backup and restore", () => {
  it("restores recipes, edits, and revisions into an empty library", async () => {
    const source = await freshLibrary();
    await importLibrary(source.store, SAMPLE_LIBRARY, { dryRun: false });
    const created = await source.operations.create({
      title: "Garlic Rice",
      ingredients: [{ amount: "1", units: "cup", ingredient: "rice" }],
      steps: ["Cook the rice."],
    });
    await source.operations.update(created.id, created.revision, { servings: 3 });
    await source.operations.update(SAMPLE_IDS.stew, 1, { title: "Smoky Chickpea Stew v2" });

    // Through JSON, as it would be on disk.
    const backup = JSON.parse(JSON.stringify(await buildBackup(source.store)));
    expect(backup).toMatchObject({ format: "mizen-library", version: 1 });
    expect(backup.recipes).toHaveLength(5);

    const target = await freshLibrary("new-machine@example.com");
    const report = await importLibrary(target.store, backup, { dryRun: false });
    expect(report).toMatchObject({ imported: 5, skipped: 0, invalid: [] });

    const strip = (rows: Awaited<ReturnType<RecipeStore["list"]>>) =>
      rows.map((row) => ({ ...row })).sort((a, b) => a.id.localeCompare(b.id));
    expect(strip(await target.store.list())).toEqual(strip(await source.store.list()));

    expect(await target.operations.get(created.id)).toMatchObject({ servings: 3, revision: 2 });
    expect(await target.operations.get(SAMPLE_IDS.stew)).toMatchObject({
      title: "Smoky Chickpea Stew v2",
      revision: 2,
    });
    // Editing keeps working after a restore, from the restored revision.
    const edited = await target.operations.update(created.id, 2, { servings: 4 });
    expect(edited.revision).toBe(3);
  });

  it("restores recipes the app allows but an agent could not create", async () => {
    const source = await freshLibrary();
    const longTitle = "Very long title ".repeat(20).trim();
    for (const [slug, recipe] of [
      ["no-steps", { title: "Just a title", ingredients: [], instructions: [] }],
      ["long-title", { ...SAMPLE_LIBRARY[1].recipe, title: longTitle }],
    ] as const) {
      await source.db.query(
        "insert into public.recipes (user_id, slug, recipe) values ($1, $2, $3::jsonb)",
        [source.userId, slug, JSON.stringify(recipe)]
      );
    }

    const backup = JSON.parse(JSON.stringify(await buildBackup(source.store)));
    const target = await freshLibrary("new-machine@example.com");
    const report = await importLibrary(target.store, backup, { dryRun: false });
    expect(report).toMatchObject({ imported: 2, skipped: 0, invalid: [] });

    const titles = (await target.store.list()).map((row) => row.recipe.title).sort();
    expect(titles).toEqual(["Just a title", longTitle].sort());
    // A long title from before the limit does not block other edits.
    const long = (await target.operations.search("very long")).recipes[0];
    expect((await target.operations.update(long.id, long.revision, { servings: 3 })).servings).toBe(
      3
    );
  });

  it("imports another account's backup into the same database under new IDs, once", async () => {
    const { db, store } = await freshLibrary();
    await importLibrary(store, SAMPLE_LIBRARY, { dryRun: false });
    const backup = JSON.parse(JSON.stringify(await buildBackup(store)));

    const friend = new RecipeStore(db, await addUser(db, "friend@example.com"));
    expect(await importLibrary(friend, backup, { dryRun: false })).toMatchObject({
      imported: 4,
      skipped: 0,
    });
    expect(await importLibrary(friend, backup, { dryRun: false })).toMatchObject({
      imported: 0,
      skipped: 4,
    });

    const mine = await store.list();
    const theirs = await friend.list();
    expect(theirs).toHaveLength(4);
    expect(mine).toHaveLength(4);
    expect(theirs.map((row) => row.id).filter((id) => mine.some((row) => row.id === id))).toEqual(
      []
    );
    expect(theirs.map((row) => row.recipe.title).sort()).toEqual(
      mine.map((row) => row.recipe.title).sort()
    );
  });

  it("leaves out other people's recipes", async () => {
    const { db, store } = await freshLibrary();
    const otherUser = await addUser(db, "other@example.com");
    await importLibrary(store, SAMPLE_LIBRARY, { dryRun: false });
    await db.query(
      "insert into public.recipes (user_id, slug, recipe) values ($1, 'theirs', $2::jsonb)",
      [otherUser, JSON.stringify(SAMPLE_LIBRARY[0].recipe)]
    );
    expect((await buildBackup(store)).recipes).toHaveLength(4);
  });
});

describe("choosing whose library to use", () => {
  it("uses the only account when no email is set", async () => {
    const { db, userId } = await freshLibrary();
    expect(await resolveLibraryUserId(db)).toBe(userId);
  });

  it("requires an email when there are several accounts", async () => {
    const { db, userId } = await freshLibrary();
    await addUser(db, "other@example.com");
    await expect(resolveLibraryUserId(db)).rejects.toThrow(/MIZEN_MCP_USER_EMAIL/);
    expect(await resolveLibraryUserId(db, "COOK@example.com")).toBe(userId);
    await expect(resolveLibraryUserId(db, "nobody@example.com")).rejects.toThrow(
      /No Mizen account/
    );
  });
});
