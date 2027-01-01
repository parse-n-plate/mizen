import type { Metadata } from "next";
import { ProductHomepage } from "@/components/ProductHomepage";

export const metadata: Metadata = {
  title: "About | Mizen",
  description: "Mizen is a free recipe app from Negi Studio. No account needed.",
  alternates: { canonical: "/" },
};

/** The product page stays reachable for people who already use the app. */
export default function AboutPage() {
  return <ProductHomepage />;
}
