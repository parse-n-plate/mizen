import {
  PublicPage,
  PublicPageTitle,
  PublicFooter,
  publicPageContainer,
  publicPageWidths,
} from "@/components/PublicPage";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { changeGroups, changelogEntries, formatEntryDate } from "./entries";

export const metadata: Metadata = {
  title: "Changelog | Mizen",
  description: "What’s new, improved and fixed in Mizen.",
};

export default function ChangelogPage() {
  return (
    <PublicPage>
      <main className={cn(publicPageContainer, publicPageWidths.document, "flex-1 py-10 sm:py-14")}>
        <PublicPageTitle>Changelog</PublicPageTitle>

        <div className="mt-10 divide-y divide-stone-200 border-t border-stone-200 dark:divide-stone-800 dark:border-stone-800 sm:mt-12">
          {changelogEntries.map((entry) => (
            <article key={entry.date} className="py-10 sm:py-12">
              <h2 className="text-balance font-serif text-2xl font-semibold leading-tight text-stone-950 dark:text-stone-50">
                {entry.title}
              </h2>
              <time
                dateTime={entry.date}
                className="mt-2 block font-sans text-sm leading-6 text-stone-500 dark:text-stone-400"
              >
                {formatEntryDate(entry.date)}
              </time>
              <p className="mt-4 text-pretty font-sans text-base leading-7 text-stone-600 dark:text-stone-400">
                {entry.description}
              </p>

              {changeGroups.map(({ key, label }) => {
                const changes = entry[key];
                if (!changes) return null;

                return (
                  <section key={key} className="mt-6">
                    <h3 className="font-sans text-base font-semibold leading-7 text-stone-950 dark:text-stone-50">
                      {label}
                    </h3>
                    <ul className="mt-1 list-disc space-y-1.5 pl-5 font-sans text-base leading-7 text-stone-600 marker:text-stone-400 dark:text-stone-400 dark:marker:text-stone-600">
                      {changes.map((change) => (
                        <li key={change}>{change}</li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </article>
          ))}
        </div>
      </main>
      <PublicFooter />
    </PublicPage>
  );
}
