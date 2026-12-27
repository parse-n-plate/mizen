import { Fragment } from "react";
import { La_Belle_Aurore, Nothing_You_Could_Do } from "next/font/google";
import { ABOUT_SIGNERS } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/** Not preloaded: the names sit near the bottom of the page. */
const gagePen = Nothing_You_Could_Do({ weight: "400", subsets: ["latin"], preload: false });
const michellePen = La_Belle_Aurore({ weight: "400", subsets: ["latin"], preload: false });
const PENS = [
  cn(gagePen.className, "-rotate-6 text-[40px]"),
  cn(michellePen.className, "-rotate-3 text-[42px]"),
];

/** Gage and Michelle's names in handwritten type, until their drawn signatures replace them. */
export function AboutSignoff() {
  return (
    <p className="flex w-fit items-center gap-x-5 pt-3 leading-none">
      {ABOUT_SIGNERS.map(({ text, href }, i) => (
        <Fragment key={text}>
          {i > 0 && <span className={cn(michellePen.className, "text-[44px]")}>&amp;</span>}
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-block rounded-sm leading-none outline-none transition-opacity hover:opacity-60 focus-visible:ring-2 focus-visible:ring-ring",
              PENS[i]
            )}
          >
            {text}
          </a>
        </Fragment>
      ))}
    </p>
  );
}
