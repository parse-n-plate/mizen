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
import { ChangeGroup } from "./ChangeGroup";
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
              <div className="mt-2 self-start font-sans text-sm leading-6 text-stone-500 dark:text-stone-400 lg:sticky lg:top-24 lg:col-start-1 lg:row-span-2 lg:row-start-2 lg:mt-0.5 lg:text-base">
                <time dateTime={entry.date}>{formatEntryDate(entry.date)}</time>
                <span aria-hidden="true" className="lg:hidden">
                  {" · "}
                </span>
                <span className="tabular-nums lg:block">Version {entry.version}</span>
              </div>
              <div className="max-w-[608px] lg:col-start-2 lg:row-start-3">
                <p className="mt-4 text-pretty font-sans text-base leading-7 text-stone-600 dark:text-stone-400">
                  {entry.description}
                </p>

                <div className="mt-5 divide-y divide-stone-100 rounded-xl border border-stone-200 px-4 dark:divide-stone-800 dark:border-stone-800">
                  {changeGroups.map(({ key, label }) => {
                    const changes = entry[key];
                    if (!changes) return null;

                    return (
                      <ChangeGroup key={key} label={label} release={entry.title}>
                        <ul className="list-disc space-y-1 text-pretty pl-5 font-sans text-base leading-7 text-stone-600 marker:text-stone-400 dark:text-stone-400 dark:marker:text-stone-600">
                          {changes.map((change) => (
                            <li key={change}>{change}</li>
                          ))}
                        </ul>
                      </ChangeGroup>
                    );
                  })}
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
      <PublicFooter />
    </PublicPage>
  );
}
