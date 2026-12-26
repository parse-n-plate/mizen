import { HomeCooksPicture } from "@/components/HomeCooksPictures";
import { InlineSticker } from "@/components/NoteStickers";
import { HOME_COOKS_COPY, type HomeCooksMoment } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

const SKY = {
  tile: "bg-[linear-gradient(#d3edff,#a3d5fb)] dark:bg-[linear-gradient(#1d4a73,#143454)]",
  body: "text-[#35566e] dark:text-[#bcd9ef]",
};
/** Prep and Cook share the sky; the library sits below them on quiet gray. */
const TILES: Record<HomeCooksMoment["id"], { tile: string; body: string }> = {
  prep: SKY,
  cook: SKY,
  keep: {
    tile: "bg-stone-100 dark:bg-stone-900/60",
    body: "text-stone-500 dark:text-stone-400",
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
      {/* Prep and Cook side by side, then the library across the bottom. */}
      <ol className="mx-auto mt-12 grid max-w-[1080px] gap-4 sm:mt-16 md:grid-cols-[3fr_2fr]">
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
