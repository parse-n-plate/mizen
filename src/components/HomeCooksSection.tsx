import { HomeCooksPicture } from "@/components/HomeCooksPictures";
import { InlineSticker } from "@/components/NoteStickers";
import { HOME_COOKS_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/** Draft: what Mizen is, who it is for, and why to use it. */
export function HomeCooksSection({
  className,
  headingClassName,
}: {
  className?: string;
  headingClassName?: string;
}) {
  return (
    <section aria-labelledby="home-cooks-heading" className={cn("py-16 sm:py-24", className)}>
      <h2 id="home-cooks-heading" className={headingClassName}>
        <span className="sr-only">{HOME_COOKS_COPY.heading}</span>
        <span aria-hidden>
          Made for people
          <br />
          who <InlineSticker icon="pan" rotate={-8} size={1.15} align={-0.34} /> cook at home
        </span>
      </h2>
      <p className="mx-auto mt-5 max-w-[34rem] text-balance text-center font-sans text-[17px] leading-7 text-stone-500 dark:text-stone-400">
        {HOME_COOKS_COPY.body}
      </p>
      {/* One leading moment, with the other two stacked beside it (below it on small screens). */}
      <ul className="mx-auto mt-12 grid max-w-[1080px] gap-4 sm:mt-16 sm:max-[1120px]:grid-cols-2 min-[1120px]:auto-rows-[312px] min-[1120px]:grid-cols-3">
        {HOME_COOKS_COPY.moments.map((moment, index) => {
          const lead = index === 0;
          return (
            <li
              key={moment.id}
              className={cn(
                "flex flex-col overflow-hidden rounded-2xl",
                lead
                  ? "bg-[linear-gradient(#d3edff,#a3d5fb)] sm:max-[1120px]:col-span-2 min-[1120px]:col-span-2 min-[1120px]:row-span-2 dark:bg-[linear-gradient(#1d4a73,#143454)]"
                  : "bg-stone-100 dark:bg-stone-900/60"
              )}
            >
              <div className={cn("p-6", lead && "sm:p-8 sm:pb-6")}>
                <h3
                  className={cn(
                    "font-sans text-[17px] font-medium text-stone-950 dark:text-stone-50",
                    lead && "text-[21px] sm:text-2xl"
                  )}
                >
                  {moment.title}
                </h3>
                <p
                  className={cn(
                    "mt-1 text-pretty font-sans text-[17px] leading-7",
                    lead
                      ? "text-[#35566e] dark:text-[#bcd9ef]"
                      : "text-stone-500 dark:text-stone-400"
                  )}
                >
                  {moment.body}
                </p>
              </div>
              <div className="min-h-0 min-[1120px]:flex-1 max-[1120px]:mt-auto">
                <HomeCooksPicture id={moment.id} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
