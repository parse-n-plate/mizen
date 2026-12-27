import {
  La_Belle_Aurore,
  Mr_De_Haviland,
  Mrs_Saint_Delafield,
  Nothing_You_Could_Do,
  Zeyada,
} from "next/font/google";
import type { AboutSignoffStyle } from "@/lib/homepage-layout";
import { ABOUT_SIGNERS } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/**
 * Stand-ins for Gage and Michelle's drawn signatures. Not preloaded, so a font
 * only downloads when its sign-off is on the page.
 */
const gagePen = Nothing_You_Could_Do({ weight: "400", subsets: ["latin"], preload: false });
const michellePen = La_Belle_Aurore({ weight: "400", subsets: ["latin"], preload: false });
const gageFormal = Mr_De_Haviland({ weight: "400", subsets: ["latin"], preload: false });
const michelleFormal = Mrs_Saint_Delafield({ weight: "400", subsets: ["latin"], preload: false });
const note = Zeyada({ weight: "400", subsets: ["latin"], preload: false });

const STYLES: Record<
  AboutSignoffStyle,
  { row: string; gage: string; michelle: string; and?: boolean }
> = {
  pen: {
    row: "gap-x-10",
    gage: cn(gagePen.className, "-rotate-6 text-[40px]"),
    michelle: cn(michellePen.className, "-rotate-3 text-[42px]"),
  },
  formal: {
    row: "gap-x-8",
    gage: cn(gageFormal.className, "text-[68px]"),
    michelle: cn(michelleFormal.className, "text-[64px]"),
  },
  note: {
    row: cn(note.className, "-rotate-2 gap-x-2.5 text-[44px]"),
    gage: "",
    michelle: "",
    and: true,
  },
};

const LINK =
  "inline-block rounded-sm leading-none outline-none transition-opacity hover:opacity-60 focus-visible:ring-2 focus-visible:ring-ring";

export function AboutSignoff({ type }: { type: AboutSignoffStyle }) {
  const { row, gage, michelle, and } = STYLES[type];
  const [first, second] = ABOUT_SIGNERS;
  return (
    <p className={cn("flex w-fit origin-left items-center pt-3 leading-none", row)}>
      <a href={first.href} target="_blank" rel="noopener noreferrer" className={cn(LINK, gage)}>
        {first.text}
      </a>
      <span className={and ? undefined : "sr-only"}>&amp;</span>
      <a
        href={second.href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(LINK, michelle)}
      >
        {second.text}
      </a>
    </p>
  );
}
