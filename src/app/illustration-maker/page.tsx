import type { Metadata } from "next";
import { IllustrationMakerLoader } from "@/components/illustration-maker/IllustrationMakerLoader";

export const metadata: Metadata = {
  title: "Illustration maker | Mizen",
  description: "Compose food illustrations from Mizen's shared parts.",
  robots: { index: false, follow: false },
};

export default function IllustrationMakerPage() {
  return <IllustrationMakerLoader />;
}
