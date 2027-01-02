import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openLibrary } from "./config";
import { buildBackup, importLibrary } from "./library";

const USAGE = `Back up, restore, or move a Mizen recipe library.

  npm run library -- backup [file]              Save every recipe to a JSON file
  npm run library -- restore <file> [--dry-run] Add the recipes from a backup
  npm run library -- import <file> [--dry-run]  Add recipes exported from another Mizen

restore and import skip recipes that are already in the library, so they are safe to
run more than once. --dry-run shows what would happen without changing anything.`;

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const force = args.includes("--force");
  const [command, fileArg] = args.filter((arg) => !arg.startsWith("--"));

  if (!command || command === "help" || args.includes("--help")) {
    console.log(USAGE);
    return command ? 0 : 1;
  }

  if (command === "backup") {
    const file = resolve(fileArg ?? `mizen-backup-${new Date().toISOString().slice(0, 10)}.json`);
    if (existsSync(file) && !force) {
      console.error(`${file} already exists. Choose another name or add --force to replace it.`);
      return 1;
    }
    const { db, store } = await openLibrary();
    try {
      const backup = await buildBackup(store);
      writeFileSync(file, `${JSON.stringify(backup, null, 2)}\n`);
      console.log(`Saved ${backup.recipes.length} recipes to ${file}`);
      return 0;
    } finally {
      await db.close();
    }
  }

  if (command === "restore" || command === "import") {
    if (!fileArg) {
      console.error(`Which file? Usage: npm run library -- ${command} <file> [--dry-run]`);
      return 1;
    }
    let content: unknown;
    try {
      content = JSON.parse(readFileSync(resolve(fileArg), "utf8"));
    } catch (err) {
      console.error(`Could not read ${fileArg}: ${err instanceof Error ? err.message : err}`);
      return 1;
    }

    const { db, store } = await openLibrary();
    try {
      const report = await importLibrary(store, content, { dryRun });
      console.log(dryRun ? "Dry run. Nothing was changed." : "Done.");
      console.log(`  ${dryRun ? "Would add" : "Added"}: ${report.imported}`);
      console.log(`  Skipped (already in the library): ${report.skipped}`);
      console.log(`  Invalid: ${report.invalid.length}`);
      for (const entry of report.invalid) {
        const name = entry.title ? `"${entry.title}"` : `entry ${entry.index + 1}`;
        console.log(`    - ${name}: ${entry.reason}`);
      }
      return 0;
    } finally {
      await db.close();
    }
  }

  console.error(`Unknown command "${command}".\n\n${USAGE}`);
  return 1;
}

main()
  .then((code) => process.exit(code))
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
