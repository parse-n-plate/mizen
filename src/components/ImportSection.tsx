import type { ReactNode } from "react";
import { ImportShot } from "@/components/FeatureThumbnails";
import { InlineSticker } from "@/components/NoteStickers";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/** The add-recipe bar taking text, a photo, then a link. */
export function ImportSection({
  body = PRODUCT_COPY.importBody,
  className,
  headingClassName,
  children,
}: {
  body?: string;
  className?: string;
  headingClassName?: string;
  /** More about saving, under the demo. */
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby="import-heading" className={cn("py-16 sm:py-24", className)}>
      <div className="mx-auto grid max-w-[960px] items-center gap-12 md:grid-cols-2 md:gap-16">
        <div className="text-center md:text-left">
          <h2 id="import-heading" className={cn(headingClassName, "md:text-left")}>
            <span className="sr-only">{PRODUCT_COPY.importHeading.replace("\n", " ")}</span>
            <span aria-hidden>
              Any <InlineSticker icon="wooden-spoon" rotate={-8} /> link, text,
              <br />
              or photo
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-[26rem] text-balance font-sans text-[17px] leading-7 text-stone-500 md:mx-0 dark:text-stone-400">
            {body}
          </p>
        </div>
        <ImportShot className="h-[380px] rounded-[20px] md:h-[480px]" />
      </div>
      {children}
    </section>
  );
}
