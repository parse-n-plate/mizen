import { NextResponse } from "next/server";
import { accountsEnabled } from "@/lib/accounts";
import { isEmailWhitelisted } from "@/lib/supabase/check-whitelist";

export async function POST(request: Request) {
  // Nothing signs in while accounts are off, so don't reveal who has an account.
  if (!accountsEnabled) return NextResponse.json({ exists: false });

  const { email } = await request.json();

  if (!email || typeof email !== "string") {
    return NextResponse.json({ exists: false });
  }

  const exists = await isEmailWhitelisted(email);
  return NextResponse.json({ exists });
}
