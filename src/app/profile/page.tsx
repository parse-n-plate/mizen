import { SettingsPage } from "@/components/SettingsModal";
import { createClient } from "@/lib/supabase/server";
import { accountsEnabled } from "@/lib/accounts";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Settings | Mizen" };

export default async function ProfilePage() {
  // Without accounts, settings are browser preferences anyone can change.
  if (!accountsEnabled) return <SettingsPage />;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase!.auth.getUser();

    if (!user) redirect("/");
  } catch {
    redirect("/");
  }

  return <SettingsPage />;
}
