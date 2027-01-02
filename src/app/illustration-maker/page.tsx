import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IllustrationMakerLoader } from "@/components/illustration-maker/IllustrationMakerLoader";

export const metadata: Metadata = {
  title: "Illustration maker | Mizen",
  description: "Compose food illustrations from Mizen's shared parts.",
  robots: { index: false, follow: false },
};

// Decided when the app is built, by the same rule as the motion-tuning panels.
const available =
  process.env.NODE_ENV === "development" || process.env.MIZEN_MOTION_TUNING === "true";

export default function IllustrationMakerPage() {
  if (!available) notFound();
  return <IllustrationMakerLoader />;
}
