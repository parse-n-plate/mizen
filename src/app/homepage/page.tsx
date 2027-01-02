import type { Metadata } from "next";
import { ProductHomepage } from "@/components/ProductHomepage";

// Search engines keep `/`, which shows visitors this same page.
export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Always the landing page. `/` opens the app instead for people who already use it. */
export default function LandingPage() {
  return <ProductHomepage />;
}
