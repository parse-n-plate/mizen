import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";

/**
 * Saves the annotations made in the illustration maker to `.illustration-notes/`,
 * so they can be read without copying them out of the browser. Local only.
 */
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") return new NextResponse(null, { status: 404 });
  // Other sites open in the browser can also reach a local server.
  if (request.headers.get("sec-fetch-site") !== "same-origin") {
    return new NextResponse(null, { status: 403 });
  }
  const form = await request.formData();
  const [browser, text, image] = ["browser", "text", "image"].map((key) => form.get(key));
  if (
    typeof browser !== "string" ||
    !/^[a-z0-9-]{1,40}$/.test(browser) ||
    typeof text !== "string" ||
    !(image instanceof Blob)
  ) {
    return new NextResponse(null, { status: 400 });
  }
  const folder = join(process.cwd(), ".illustration-notes");
  await mkdir(folder, { recursive: true });
  await Promise.all([
    writeFile(join(folder, `${browser}.md`), `${text}\n`),
    writeFile(join(folder, `${browser}.png`), Buffer.from(await image.arrayBuffer())),
  ]);
  return new NextResponse(null, { status: 204 });
}
