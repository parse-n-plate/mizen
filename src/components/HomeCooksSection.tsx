import Image from "next/image";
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
      <ul className="mx-auto mt-12 grid max-w-[960px] gap-4 sm:mt-16 md:grid-cols-3">
        {HOME_COOKS_COPY.moments.map((moment) => (
          <li
            key={moment.title}
            className="flex gap-5 rounded-2xl bg-stone-100 p-6 md:flex-col md:gap-10 dark:bg-stone-900/60"
          >
            <Image
              src={moment.image}
              alt=""
              width={72}
              height={72}
              className="size-14 shrink-0 object-contain md:size-[72px]"
            />
            <div>
              <h3 className="font-sans text-[17px] font-medium text-stone-950 dark:text-stone-50">
                {moment.title}
              </h3>
              <p className="mt-1.5 font-sans text-[17px] leading-7 text-stone-500 dark:text-stone-400">
                {moment.body}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
