"use client";

import { useCallback, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform, type MotionStyle } from "motion/react";
import LinkRound from "@solar-icons/react/csr/text-formatting/LinkRound";
import ChecklistMinimalistic from "@solar-icons/react/csr/list/ChecklistMinimalistic";
import UsersGroupRounded from "@solar-icons/react/csr/users/UsersGroupRounded";
import Ruler from "@solar-icons/react/csr/tools/Ruler";
import NotesMinimalistic from "@solar-icons/react/csr/notes/NotesMinimalistic";
import Gift from "@solar-icons/react/csr/ui/Gift";
import Printer from "@solar-icons/react/csr/devices/Printer";
import Heart from "@solar-icons/react/csr/like/Heart";
import PenNewSquare from "@solar-icons/react/csr/messages/PenNewSquare";
import { BetaAuthModal } from "@/components/BetaAuthModal";
import { LandingAuthCta, TryItNowButton } from "@/components/LandingAuthCta";
import { PhoneImportMockup } from "@/components/PhoneImportMockup";
import { InlineSticker, NoteStickers } from "@/components/NoteStickers";
import { CLOSING_SECTION_DEFAULTS, type ClosingSectionConfig } from "@/lib/homepage-layout";
import { WaitlistRecipePreview } from "@/components/WaitlistRecipePreview";
import { accountsEnabled } from "@/lib/accounts";
import { useAppAccess } from "@/hooks/useAppAccess";
import { PublicBrand, PublicFooterNav } from "@/components/PublicPage";
import { WhoMadeIt } from "@/components/WhoMadeIt";
import {
  ABOUT_NOTE,
  ABOUT_SECTION_ID,
  ABOUT_SIGNATURE,
  NEGI_STUDIO_URL,
  PRODUCT_COPY,
  PRODUCT_FEATURES,
  type CopySegment,
  type ProductFeature,
} from "@/lib/product-copy";
import { cn } from "@/lib/utils";
import { developerFeedbackToolsEnabled } from "@/lib/features";
import { useNoteEntrance } from "@/hooks/useNoteEntrance";
import { NOTE_ENTRANCE_DEFAULTS, type NoteEntranceConfig } from "@/lib/sunset-note-motion";
import { SUNSET_EXAMPLE_RECIPES } from "@/lib/sunset-example-recipe";
import { sunsetPaletteStyle } from "@/lib/sunset-edge-colors";
import { useSunsetEdgeColors } from "@/hooks/useSunsetEdgeColors";

function HeroBook() {
  const reduceMotion = useReducedMotion();
  return (
    <motion.img
      src="/assets/hero-book.svg"
      alt=""
      aria-hidden
      className="mx-[0.06em] inline-block h-[1.05em] w-auto align-[-0.14em]"
      draggable={false}
      whileHover={{
        rotate: reduceMotion ? 0 : [0, -4, 4, -4, 0],
        scale: 1.05,
        transition: {
          rotate: { duration: 0.6, ease: "easeInOut" },
          scale: { duration: 0.2, ease: "easeOut" },
        },
      }}
      whileTap={{ scale: 0.95 }}
    />
  );
}

function HeroPot() {
  const reduceMotion = useReducedMotion();
  return (
    <motion.img
      src="/assets/hero-pot.svg"
      alt=""
      aria-hidden
      className="mx-[0.06em] inline-block h-[1.2em] w-auto align-[-0.24em]"
      draggable={false}
      whileHover={{
        rotate: reduceMotion ? 0 : [0, -3, 3, -3, 2, -1, 0],
        transition: { duration: 0.5, ease: "easeInOut" },
      }}
      whileTap={{ scale: 0.95 }}
    />
  );
}

function HeroHeadline() {
  // Each line stays whole so an illustration never drifts away from its word.
  return (
    <>
      <span className="block whitespace-nowrap">
        Every <HeroBook /> recipe,
      </span>
      <span className="block whitespace-nowrap">
        same <HeroPot /> format.
      </span>
    </>
  );
}

// Tuning controls for local dev and Vercel preview/staging builds. Both values
// are inlined at build time, so production builds drop this import entirely
// and ship only NOTE_ENTRANCE_DEFAULTS.
const SunsetNoteMotionDial =
  (process.env.NODE_ENV === "development" || process.env.MIZEN_MOTION_TUNING === "true") &&
  developerFeedbackToolsEnabled
    ? dynamic(() => import("@/components/SunsetNoteMotionDial"), { ssr: false })
    : null;

const HomepageLayoutDial =
  (process.env.NODE_ENV === "development" || process.env.MIZEN_MOTION_TUNING === "true") &&
  developerFeedbackToolsEnabled
    ? dynamic(() => import("@/components/HomepageLayoutDial"), { ssr: false })
    : null;

// Inline version of the closing heading: stickers sit in the line like the
// hero's book and pot.
function ClosingHeadingInline({ config }: { config: ClosingSectionConfig }) {
  return (
    <span className="whitespace-nowrap">
      Try <InlineSticker icon="pan" {...config.pan} /> Mizen{" "}
      <InlineSticker icon="tomato" {...config.tomato} /> now
    </span>
  );
}

/**
 * A heading with stickers set into the line. Screen readers get the plain
 * copy; the decorated version is hidden from them.
 */
function StickerHeading({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <>
      <span className="sr-only">{text.replace("\n", " ")}</span>
      <span aria-hidden>{children}</span>
    </>
  );
}

const NOTE_LINK =
  "rounded-sm font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 hover:decoration-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mizen-blue dark:text-stone-100 dark:decoration-stone-600 dark:hover:decoration-stone-100 transition-none";

function ExampleRecipeCard() {
  const [index] = useState(() => (Math.random() < 0.5 ? 0 : 1));

  return (
    <div className="[mask-image:linear-gradient(to_bottom,black_70%,transparent)]">
      <div className="mx-auto flex h-[clamp(420px,62svh,620px)] max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-[0_24px_60px_-24px_rgb(0_0_0/0.18)] dark:border-stone-800 dark:bg-stone-950">
        <div
          aria-hidden
          className="flex h-10 shrink-0 items-center gap-1.5 border-b border-stone-100 px-4 dark:border-stone-800"
        >
          <div className="size-2.5 rounded-full bg-stone-200 dark:bg-stone-700" />
          <div className="size-2.5 rounded-full bg-stone-200 dark:bg-stone-700" />
          <div className="size-2.5 rounded-full bg-stone-200 dark:bg-stone-700" />
        </div>
        <div className="min-h-0 flex-1">
          <WaitlistRecipePreview
            recipe={SUNSET_EXAMPLE_RECIPES[index]}
            sourceType="url"
            showSourceAttachment={false}
          />
        </div>
      </div>
    </div>
  );
}

const FEATURE_ICONS: Record<ProductFeature["id"], typeof LinkRound> = {
  import: LinkRound,
  servings: UsersGroupRounded,
  units: Ruler,
  "check-off": ChecklistMinimalistic,
  "prep-notes": NotesMinimalistic,
  free: Gift,
  "copy-print": Printer,
  favorites: Heart,
  edit: PenNewSquare,
};

const PAGE_X =
  "pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))] sm:pl-[max(2rem,env(safe-area-inset-left))] sm:pr-[max(2rem,env(safe-area-inset-right))]";

const SECTION_HEADING =
  "whitespace-pre-line text-balance text-center font-serif text-[clamp(30px,4.6vw,44px)] font-semibold leading-[1.2] tracking-[-0.02em] text-stone-950 dark:text-stone-50";

const PRIMARY_CTA =
  "inline-flex h-11 items-center justify-center rounded-full bg-stone-900 px-6 font-sans text-[15px] font-semibold text-white hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mizen-blue dark:bg-stone-50 dark:text-stone-900 dark:hover:bg-stone-200 transition-none";

// The closing section stays white throughout; the sky fades in behind it.
// The footer text below still blends from dark to white with the sky
// (--sky-fade runs 0 → 1), so it reads on the white page mid-scroll.
const ON_SKY_HEADING = "text-white dark:text-stone-50";
const ON_SKY_BODY = "text-white dark:text-stone-400";
const FOOTER_TEXT =
  "font-sans text-sm font-medium text-[color:color-mix(in_srgb,rgb(255_255_255/0.9)_calc(var(--sky-fade,1)*100%),#57534e)] dark:text-[rgb(255_255_255/0.5)]";

// Hover follows the sky like the resting color: full white on the blue, near
// black on the white page, with an underline so the change reads on both.
const FOOTER_LINK_HOVER =
  "underline-offset-4 decoration-current/60 hover:underline hover:text-[color:color-mix(in_srgb,#fff_calc(var(--sky-fade,1)*100%),#1c1917)] dark:hover:text-white";

const HEADER_LINK =
  "whitespace-nowrap rounded-md bg-transparent px-0 py-1 font-sans text-[15px] font-semibold text-stone-400 hover:bg-transparent hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mizen-blue dark:bg-transparent dark:text-stone-500 dark:hover:bg-transparent dark:hover:text-stone-100 transition-none";

/**
 * Without accounts, the page invites people straight into the app. With accounts,
 * the header's sign-in link is the way in, so this renders nothing.
 */
function PrimaryCta({ className }: { className?: string }) {
  const { inApp, loading } = useAppAccess();
  if (accountsEnabled) return null;
  if (loading) {
    return <span aria-hidden className={cn("inline-block h-11 w-[132px]", className)} />;
  }
  if (inApp) {
    return (
      <Link href="/" className={cn(PRIMARY_CTA, className)}>
        Open app
      </Link>
    );
  }
  return (
    <TryItNowButton className={cn(PRIMARY_CTA, className)}>{PRODUCT_COPY.ctaButton}</TryItNowButton>
  );
}

function NoteSegments({ segments }: { segments: CopySegment[] }) {
  return segments.map((segment, i) =>
    typeof segment === "string" ? (
      segment
    ) : (
      <a
        key={i}
        href={segment.href}
        target="_blank"
        rel="noopener noreferrer"
        className={NOTE_LINK}
      >
        {segment.text}
      </a>
    )
  );
}

export function ProductHomepage() {
  const [authOpen, setAuthOpen] = useState(false);
  const [closing, setClosing] = useState<ClosingSectionConfig>(CLOSING_SECTION_DEFAULTS);
  const noteRef = useRef<HTMLDivElement>(null);
  const noteConfigRef = useRef<NoteEntranceConfig>(NOTE_ENTRANCE_DEFAULTS);
  const getNoteConfig = useCallback(() => noteConfigRef.current, []);
  const setNoteConfig = useCallback((config: NoteEntranceConfig) => {
    noteConfigRef.current = config;
  }, []);
  const { replay: replayNote } = useNoteEntrance(noteRef, getNoteConfig);

  // The blue sky fades in as the closing section scrolls into view, and is
  // fully blue once that section's top reaches the middle of the screen.
  // Safari's bars follow it on phones.
  const pageRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress: bottomProgress } = useScroll({
    target: bottomRef,
    offset: ["start end", "start 50%"],
  });
  const skyOpacity = useTransform(bottomProgress, [0, 1], [0, 1]);
  useSunsetEdgeColors({ page: pageRef, sky: skyRef });

  return (
    <div
      ref={pageRef}
      style={sunsetPaletteStyle}
      className="landing-scroll relative flex min-h-screen flex-1 flex-col bg-[var(--sunset-base-light)] text-stone-900 dark:bg-[var(--sunset-base-dark)] dark:text-stone-100"
    >
      <motion.div
        ref={skyRef}
        aria-hidden
        style={{ opacity: reduceMotion ? 1 : skyOpacity }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[1380px] bg-[image:var(--sunset-sky)] will-change-[opacity] dark:hidden"
      />
      <header className="absolute inset-x-0 top-0 z-10">
        <div
          className={cn(
            "mx-auto flex w-full max-w-[1200px] items-center justify-between gap-6 pt-[max(1.5rem,env(safe-area-inset-top))]",
            PAGE_X
          )}
        >
          <PublicBrand />
          <nav aria-label="Site" className="flex items-center gap-4 sm:gap-8">
            <Link href="/faq" className={HEADER_LINK}>
              FAQ
            </Link>
            <Link href="/changelog" className={HEADER_LINK}>
              Changelog
            </Link>
            <LandingAuthCta onSignIn={() => setAuthOpen(true)} className={HEADER_LINK} />
          </nav>
        </div>
      </header>

      {/* Content sits above the sky layer. */}
      <div className="relative flex flex-1 flex-col">
        <section
          className={cn(
            "flex min-h-[92svh] flex-col items-center justify-center pb-16 pt-28 text-center",
            PAGE_X
          )}
        >
          <h1 className="max-w-[760px] text-balance font-serif text-[clamp(34px,6.2vw,56px)] font-semibold leading-[1.32] tracking-[-0.02em] text-stone-950 dark:text-stone-50">
            <HeroHeadline />
          </h1>

          <p className="mt-6 max-w-[30rem] text-balance font-sans text-lg leading-8 text-stone-500 dark:text-stone-400">
            {PRODUCT_COPY.homepageSub}
          </p>
        </section>

        <section aria-labelledby="preview-heading" className={cn("py-16 sm:py-24", PAGE_X)}>
          <h2 id="preview-heading" className={SECTION_HEADING}>
            <StickerHeading text={PRODUCT_COPY.previewHeading}>
              Ingredients <InlineSticker icon="tomato" rotate={-8} /> and steps{" "}
              <InlineSticker icon="whisk" rotate={12} />,
              <br />
              nothing else.
            </StickerHeading>
          </h2>
          <div className="mt-12 sm:mt-16">
            <ExampleRecipeCard />
          </div>
        </section>

        <section aria-labelledby="photo-heading" className={cn("py-16 sm:py-24", PAGE_X)}>
          <div className="mx-auto grid max-w-[960px] items-center gap-12 md:grid-cols-2 md:gap-16">
            <div className="text-center md:text-left">
              <h2 id="photo-heading" className={cn(SECTION_HEADING, "md:text-left")}>
                <StickerHeading text={PRODUCT_COPY.photoHeading}>
                  In a <InlineSticker icon="book" rotate={-8} /> cookbook?
                  <br />
                  Snap a photo.
                </StickerHeading>
              </h2>
              <p className="mx-auto mt-5 max-w-[26rem] text-balance font-sans text-[17px] leading-7 text-stone-500 md:mx-0 dark:text-stone-400">
                {PRODUCT_COPY.photoBody}
              </p>
            </div>
            <div className="flex justify-center">
              <PhoneImportMockup />
            </div>
          </div>
        </section>

        <section
          id="features"
          aria-labelledby="features-heading"
          className={cn("scroll-mt-6 py-20 sm:py-32", PAGE_X)}
        >
          <h2 id="features-heading" className={SECTION_HEADING}>
            <StickerHeading text={PRODUCT_COPY.featuresHeading}>
              Cook <InlineSticker icon="skillet-eggs" rotate={-6} /> from the{" "}
              <InlineSticker icon="book" rotate={8} /> recipe,
              <br />
              not the blog post
            </StickerHeading>
          </h2>
          <ul className="mx-auto mt-14 grid max-w-[960px] gap-x-12 gap-y-10 sm:mt-20 sm:gap-y-14 md:grid-cols-3">
            {PRODUCT_FEATURES.map((feature) => {
              const Icon = FEATURE_ICONS[feature.id];
              return (
                <li key={feature.id}>
                  <Icon size={28} aria-hidden className="text-stone-500 dark:text-stone-400" />
                  <h3 className="mt-5 font-sans text-[17px] font-medium text-stone-950 dark:text-stone-50">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 font-sans text-[17px] leading-7 text-stone-500 dark:text-stone-400">
                    {feature.body}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          id={ABOUT_SECTION_ID}
          aria-labelledby="about-heading"
          className={cn("scroll-mt-6 py-20 sm:py-28", PAGE_X)}
        >
          {/* The block is the animated unit; the section (and its #about anchor) never moves. */}
          <div ref={noteRef} className="mx-auto max-w-[620px]">
            <h2 id="about-heading" className={SECTION_HEADING}>
              {PRODUCT_COPY.aboutHeading}
            </h2>
            <div className="mt-10 space-y-5 font-sans text-[17px] leading-8 text-stone-700 dark:text-stone-300">
              {ABOUT_NOTE.map((paragraph, i) => (
                <p key={i}>
                  <NoteSegments segments={paragraph} />
                </p>
              ))}
              <p>
                <NoteSegments segments={ABOUT_SIGNATURE} />
              </p>
            </div>
          </div>
        </section>

        {/* Scroll target for the sky fade: the closing section (when shown) and footer. */}
        <motion.div
          ref={bottomRef}
          style={{ "--sky-fade": reduceMotion ? 1 : skyOpacity } as unknown as MotionStyle}
          className="mt-auto flex flex-col"
        >
          {!accountsEnabled && (
            <section
              aria-labelledby="try-heading"
              className={cn("overflow-x-clip py-16 sm:py-24", PAGE_X)}
            >
              {/* Stickers scatter around this box, as they do around the note on prod. */}
              <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center py-12 text-center sm:py-16">
                {closing.stickers === "scattered" && <NoteStickers />}
                <h2 id="try-heading" className={cn(SECTION_HEADING, ON_SKY_HEADING)}>
                  {closing.stickers === "inline" ? (
                    <>
                      <span className="sr-only">{PRODUCT_COPY.ctaHeading}</span>
                      <span aria-hidden>
                        <ClosingHeadingInline config={closing} />
                      </span>
                    </>
                  ) : (
                    PRODUCT_COPY.ctaHeading
                  )}
                </h2>
                <p
                  className={cn(
                    "mt-4 max-w-md text-balance font-sans text-[17px] font-medium leading-7",
                    ON_SKY_BODY
                  )}
                >
                  {PRODUCT_COPY.ctaBody}
                </p>
                <PrimaryCta className="mt-10" />
              </div>
            </section>
          )}

          <footer className="pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.75rem))] pt-6">
            <div
              className={cn(
                "mx-auto flex w-full min-w-0 max-w-[1200px] flex-wrap items-center justify-between gap-x-8 gap-y-4",
                PAGE_X
              )}
            >
              <WhoMadeIt
                borderColor="border-[#2F8FE8] dark:border-stone-950"
                textClassName={FOOTER_TEXT}
                label={
                  <>
                    {PRODUCT_COPY.madeBy}{" "}
                    <a
                      href={NEGI_STUDIO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-current/50 underline-offset-4 hover:opacity-80 transition-none"
                    >
                      Negi Studio
                    </a>
                  </>
                }
              />
              <PublicFooterNav linkClassName={cn(FOOTER_TEXT, FOOTER_LINK_HOVER)} />
            </div>
          </footer>
        </motion.div>
      </div>

      {HomepageLayoutDial && <HomepageLayoutDial onConfigChange={setClosing} />}
      {SunsetNoteMotionDial && (
        <SunsetNoteMotionDial onConfigChange={setNoteConfig} onReplay={replayNote} />
      )}
      {accountsEnabled && <BetaAuthModal open={authOpen} onOpenChange={setAuthOpen} />}
    </div>
  );
}
