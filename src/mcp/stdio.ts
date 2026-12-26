import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { openLibrary } from "./config";
import { RecipeOperations } from "./operations";
import { createMizenMcpServer } from "./server";

// stdout carries MCP messages only. Everything a person should read goes to stderr.
async function main() {
  const { db, store, appUrl } = await openLibrary();
  const server = createMizenMcpServer(new RecipeOperations(store, appUrl));

  const shutdown = async () => {
    await server.close().catch(() => {});
    await db.close().catch(() => {});
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  process.stdin.on("close", shutdown);

  await server.connect(new StdioServerTransport());
  console.error("[mizen-mcp] ready");
}

main().catch((err) => {
  console.error(`[mizen-mcp] could not start: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
