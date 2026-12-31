import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { Reviews } from "@/lib/illustration-review";

const folder = () => join(process.cwd(), ".illustration-notes");
const file = () => join(folder(), "review.json");
const read = (): Reviews => (existsSync(file()) ? JSON.parse(readFileSync(file(), "utf8")) : {});

const change = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,60}$/),
  /** Null takes the choice back. */
  review: z
    .object({
      verdict: z.enum(["accept", "edit"]),
      note: z.string().max(2000),
      version: z.string().regex(/^[0-9a-f]{8}$/),
      at: z.string().max(40),
    })
    .nullable(),
});

const local = () => process.env.NODE_ENV === "development";

/** The choices made on the review page, kept in `.illustration-notes/`. Local only. */
export async function GET() {
  if (!local()) return new NextResponse(null, { status: 404 });
  return NextResponse.json(read(), { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  if (!local()) return new NextResponse(null, { status: 404 });
  // Other sites open in the browser can also reach a local server.
  if (request.headers.get("sec-fetch-site") !== "same-origin") {
    return new NextResponse(null, { status: 403 });
  }
  const parsed = change.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new NextResponse(null, { status: 400 });
  const { id, review } = parsed.data;
  // Read and written in one go, so two quick choices never overwrite each other.
  const reviews = read();
  if (review) reviews[id] = review;
  else delete reviews[id];
  mkdirSync(folder(), { recursive: true });
  writeFileSync(file(), JSON.stringify(reviews, null, 2));
  return new NextResponse(null, { status: 204 });
}
