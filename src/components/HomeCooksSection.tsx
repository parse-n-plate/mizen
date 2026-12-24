import { HomeCooksPicture } from "@/components/HomeCooksPictures";
import { InlineSticker } from "@/components/NoteStickers";
import { HOME_COOKS_COPY, type HomeCooksMoment } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/** A color per stage, so the three pictures don't read as one more white screen on blue. */
const TILES: Record<HomeCooksMoment["id"], { tile: string; body: string }> = {
  keep: {
    tile: "bg-[linear-gradient(#d3edff,#a3d5fb)] dark:bg-[linear-gradient(#1d4a73,#143454)]",
    body: "text-[#35566e] dark:text-[#bcd9ef]",
  },
  prep: {
    tile: "bg-[linear-gradient(#fff3cc,#ffe08f)] dark:bg-[linear-gradient(#54431a,#3a2e10)]",
    body: "text-[#6b5518] dark:text-[#ecdcae]",
  },
  cook: {
    tile: "bg-[linear-gradient(#ffe5db,#ffc2aa)] dark:bg-[linear-gradient(#5e3223,#412115)]",
    body: "text-[#7a4430] dark:text-[#f3cdbf]",
  },
};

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
      {/* One recipe from start to finish: the library across the top, then Prep and Cook side by side. */}
      <ol className="mx-auto mt-12 grid max-w-[1080px] gap-4 sm:mt-16 md:grid-cols-2">
        {HOME_COOKS_COPY.moments.map((moment) => (
          <li
            key={moment.id}
            className={cn(
              "flex flex-col overflow-hidden rounded-2xl",
              TILES[moment.id].tile,
              moment.id === "keep" && "md:col-span-2 md:flex-row md:items-center"
            )}
          >
            <div
              className={cn(
                "p-6 pb-0 md:p-8 md:pb-0",
                moment.id === "keep" && "md:w-[38%] md:pb-8"
              )}
            >
              <h3 className="font-sans text-[21px] font-medium text-stone-950 sm:text-2xl dark:text-stone-50">
                {moment.title}
              </h3>
              <p
                className={cn(
                  "mt-1 max-w-[25rem] text-pretty font-sans text-[17px] leading-7",
                  TILES[moment.id].body
                )}
              >
                {moment.body}
              </p>
            </div>
            <div className="mt-auto min-w-0 md:flex-1">
              <HomeCooksPicture id={moment.id} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
