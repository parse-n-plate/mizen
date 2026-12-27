import { HomeCooksPicture } from "@/components/HomeCooksPictures";
import { InlineSticker } from "@/components/NoteStickers";
import { HOME_COOKS_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/** Draft: one recipe from the cutting board to the stove, told with one picture. */
export function HomeCooksSection({
  className,
  headingClassName,
}: {
  className?: string;
  headingClassName?: string;
}) {
  return (
    <section aria-labelledby="home-cooks-heading" className={cn("py-16 sm:py-24", className)}>
      <div className="mx-auto grid max-w-[960px] items-center gap-12 md:grid-cols-[5fr_6fr] md:gap-14">
        {/* Picture first on desktop, so this doesn't repeat the photo section's layout below. */}
        <div className="text-center md:order-2 md:text-left">
          <h2 id="home-cooks-heading" className={cn(headingClassName, "md:text-left")}>
            <span className="sr-only">{HOME_COOKS_COPY.heading}</span>
            <span aria-hidden>
              Made for people
              <br />
              who <InlineSticker icon="pan" rotate={-8} size={1.15} align={-0.34} /> cook at home
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-[26rem] text-balance font-sans text-[17px] leading-7 text-stone-500 md:mx-0 dark:text-stone-400">
            {HOME_COOKS_COPY.body}
          </p>
        </div>
        <HomeCooksPicture />
      </div>
    </section>
  );
}
