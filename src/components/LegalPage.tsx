import type { ReactNode } from "react";
import {
  PublicPage,
  PublicPageTitle,
  PublicFooter,
  publicPageContainer,
  publicPageWidths,
} from "@/components/PublicPage";
import { cn } from "@/lib/utils";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <PublicPage>
      <main className={cn(publicPageContainer, publicPageWidths.document, "flex-1 py-10 sm:py-14")}>
        <PublicPageTitle>{title}</PublicPageTitle>
        {children}
      </main>
      <PublicFooter />
    </PublicPage>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
        {title}
      </h2>
      <div className="space-y-3 font-sans text-base leading-relaxed text-stone-600 dark:text-stone-400">
        {children}
      </div>
    </section>
  );
}

export function LegalContact({ children }: { children: ReactNode }) {
  return (
    <a
      href="mailto:hello@mizen.recipes"
      className="underline underline-offset-4 hover:text-stone-900 dark:hover:text-stone-100"
    >
      {children}
    </a>
  );
}
