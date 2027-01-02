import AltArrowDown from "@solar-icons/react/ssr/arrows/AltArrowDown";
import {
  PublicPage,
  PublicPageTitle,
  PublicFooter,
  publicPageContainer,
  publicPageWidths,
} from "@/components/PublicPage";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { connection } from "next/server";
import { changeGroups, changelogEntries, formatEntryDate } from "./entries";
import { pickIcons } from "./icons";

const ICON_HEIGHT = 60;

export const metadata: Metadata = {
  title: "Changelog | Mizen",
  description: "What’s new in Mizen, with the latest fixes and improvements.",
};

export default async function ChangelogPage() {
  // Render on each visit, so the drawings change.
  await connection();
  const icons = pickIcons(changelogEntries.length);

  return (
    <PublicPage>
      <main className={cn(publicPageContainer, publicPageWidths.wide, "flex-1 py-10 sm:py-14")}>
        <PublicPageTitle>Changelog</PublicPageTitle>

        <div className="mt-10 divide-y divide-stone-200 border-t border-stone-200 dark:divide-stone-800 dark:border-stone-800 sm:mt-12">
          {changelogEntries.map((entry, index) => (
            <article
              key={entry.version}
              className="py-10 sm:py-12 lg:grid lg:grid-cols-[224px_minmax(0,608px)] lg:grid-rows-[auto_auto_1fr]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- small SVG drawings */}
              <img
                src={icons[index].src}
                alt=""
                width={Math.round(ICON_HEIGHT * icons[index].aspect)}
                height={ICON_HEIGHT}
                className="mb-4 h-[60px] w-auto lg:col-start-2 lg:row-start-1 lg:justify-self-start"
              />
              <h2 className="text-balance lg:col-start-2 lg:row-start-2 font-serif text-2xl font-semibold leading-tight text-stone-950 dark:text-stone-50">
                {entry.title}
              </h2>
              <time
                dateTime={entry.date}
                className="mt-2 block self-start font-sans text-sm leading-6 text-stone-500 dark:text-stone-400 lg:sticky lg:top-24 lg:col-start-1 lg:row-span-2 lg:row-start-2 lg:mt-0.5 lg:text-base"
              >
                {formatEntryDate(entry.date)}
              </time>
              <div className="max-w-[608px] lg:col-start-2 lg:row-start-3">
                <p className="mt-4 text-pretty font-sans text-base leading-7 text-stone-600 dark:text-stone-400">
                  {entry.description}
                </p>

                <details className="group mt-5">
                  <summary className="relative inline-flex h-8 cursor-pointer list-none items-center gap-1.5 rounded-lg bg-stone-100 pl-3 pr-2.5 font-sans text-sm font-medium text-stone-600 transition-none after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-[''] hover:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mizen-blue dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700 [&::-webkit-details-marker]:hidden">
                    What changed
                    <span className="sr-only">in {entry.title}</span>
                    <AltArrowDown aria-hidden="true" className="size-4 group-open:rotate-180" />
                  </summary>

                  <div className="space-y-5 pt-5">
                    <p className="font-sans text-base leading-7 tabular-nums text-stone-500 dark:text-stone-400">
                      Version {entry.version}
                    </p>
                    {changeGroups.map(({ key, label }) => {
                      const changes = entry[key];
                      if (!changes) return null;

                      return (
                        <section key={key}>
                          <h3 className="font-sans text-base font-semibold leading-7 text-stone-950 dark:text-stone-50">
                            {label}
                          </h3>
                          <ul className="mt-1 list-disc space-y-1 pl-5 font-sans text-base leading-7 text-stone-600 marker:text-stone-400 dark:text-stone-400 dark:marker:text-stone-600">
                            {changes.map((change) => (
                              <li key={change}>{change}</li>
                            ))}
                          </ul>
                        </section>
                      );
                    })}
                  </div>
                </details>
              </div>
            </article>
          ))}
        </div>
      </main>
      <PublicFooter />
    </PublicPage>
  );
}
