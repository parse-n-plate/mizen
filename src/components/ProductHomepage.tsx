"use client";

import { useCallback, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform, type MotionStyle } from "motion/react";
import { BetaAuthModal } from "@/components/BetaAuthModal";
import { LandingAuthCta, TryItNowButton } from "@/components/LandingAuthCta";
import { InlineSticker, NoteStickers } from "@/components/NoteStickers";
import { AssistantSection } from "@/components/AssistantSection";
import { ExampleRecipesSection } from "@/components/ExampleRecipesSection";
import { FeatureExplorer } from "@/components/FeatureExplorer";
import { HeroDirections } from "@/components/heroes/HeroDirections";
import { FlowSections } from "@/components/FlowSections";
import { ImportSection } from "@/components/ImportSection";
import { HomeCooksSection } from "@/components/HomeCooksSection";
import {
  CLOSING_SECTION_DEFAULTS,
  FLOW_HEROES,
  HOMEPAGE_DRAFT_DEFAULTS,
  type ClosingSectionConfig,
  type HomepageDraftConfig,
} from "@/lib/homepage-layout";
import { WaitlistRecipePreview } from "@/components/WaitlistRecipePreview";
import { accountsEnabled } from "@/lib/accounts";
import { useAppAccess } from "@/hooks/useAppAccess";
import { PublicBrand, PublicFooterNav } from "@/components/PublicPage";
import { WhoMadeIt } from "@/components/WhoMadeIt";
import {
  ABOUT_LETTER,
  ABOUT_NOTE,
  ABOUT_SECTION_ID,
  ABOUT_SIGNATURE,
  NEGI_STUDIO_URL,
  PRODUCT_COPY,
  type CopySegment,
} from "@/lib/product-copy";
import { cn } from "@/lib/utils";
import { developerFeedbackToolsEnabled } from "@/lib/features";
import { useNoteEntrance } from "@/hooks/useNoteEntrance";
import { NOTE_ENTRANCE_DEFAULTS, type NoteEntranceConfig } from "@/lib/sunset-note-motion";
import { SUNSET_EXAMPLE_RECIPES } from "@/lib/sunset-example-recipe";
import { sunsetPaletteStyle } from "@/lib/sunset-edge-colors";
import { useSunsetEdgeColors } from "@/hooks/useSunsetEdgeColors";

function HeroHeadline() {
  // Each line stays whole so an illustration never drifts away from its word.
  return (
    <>
      <span className="block whitespace-nowrap">
        Every <InlineSticker icon="book" rotate={-6} size={1.05} align={-0.22} /> recipe,
      </span>
      <span className="block whitespace-nowrap">
        same <InlineSticker icon="pot" rotate={6} size={1.2} align={-0.32} /> format.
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
// The blue heroes: gray links are too faint on them, and the gray button looks dull.
const SKY_LINK = "text-[#234d6e] hover:text-stone-950 dark:text-[#bcd9ef] dark:hover:text-stone-50";
const SKY_CTA =
  "bg-stone-950 text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-300";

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

function NoteSegments({
  segments,
  linkClassName = NOTE_LINK,
}: {
  segments: CopySegment[];
  linkClassName?: string;
}) {
  return segments.map((segment, i) =>
    typeof segment === "string" ? (
      segment
    ) : (
      <a
        key={i}
        href={segment.href}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClassName}
      >
        {segment.text}
      </a>
    )
  );
}

/** Same weight and color as the text around it, marked only by its underline. */
const QUIET_LINK =
  "rounded-sm underline decoration-stone-900/30 decoration-1 underline-offset-[3px] outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring dark:decoration-stone-100/40";

/** The about note as a short letter: an opening line, the story, a signature, then the license. */
function AboutLetter() {
  return (
    <>
      <h2 id="about-heading" className={cn(SECTION_HEADING, "text-left")}>
        {PRODUCT_COPY.aboutHeading}
      </h2>
      <p className="mt-6 text-pretty font-serif text-[22px] font-medium leading-[1.45] tracking-[-0.01em] text-stone-950 sm:mt-8 sm:text-[26px] dark:text-stone-50">
        {ABOUT_LETTER.lead}
      </p>
      <div className="mt-6 space-y-6 text-pretty font-sans text-[17px] leading-7 text-stone-700 dark:text-stone-300">
        {ABOUT_LETTER.body.map((paragraph, i) => (
          <p key={i}>
            <NoteSegments segments={paragraph} linkClassName={QUIET_LINK} />
          </p>
        ))}
      </div>
      <p className="mt-10 font-serif text-xl font-medium text-stone-950 dark:text-stone-50">
        <NoteSegments
          segments={ABOUT_SIGNATURE}
          linkClassName={cn(QUIET_LINK, "no-underline hover:underline")}
        />
      </p>
      <p className="mt-10 text-pretty font-sans text-sm leading-6 text-stone-600 dark:text-stone-400">
        <NoteSegments segments={ABOUT_LETTER.finePrint} linkClassName={QUIET_LINK} />
      </p>
    </>
  );
}

export function ProductHomepage({
  initialDraft = HOMEPAGE_DRAFT_DEFAULTS,
}: {
  initialDraft?: HomepageDraftConfig;
}) {
  const [authOpen, setAuthOpen] = useState(false);
  const [draft, setDraft] = useState<HomepageDraftConfig>(initialDraft);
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
  const hero = draft.flow === "current" ? draft.hero : FLOW_HEROES[draft.flow];
  const onSky = ["sky", "cook", "devices", "cards", "books"].includes(hero);

  return (
    <div
      ref={pageRef}
      data-pictures={draft.pictureBackgrounds ? undefined : "plain"}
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
            <Link href="/faq" className={cn(HEADER_LINK, onSky && SKY_LINK)}>
              FAQ
            </Link>
            <Link href="/changelog" className={cn(HEADER_LINK, onSky && SKY_LINK)}>
              Changelog
            </Link>
            <LandingAuthCta
              onSignIn={() => setAuthOpen(true)}
              className={cn("whitespace-nowrap", onSky && SKY_CTA)}
            />
          </nav>
        </div>
      </header>

      {/* Content sits above the sky layer. */}
      <div className="relative flex flex-1 flex-col">
        {hero !== "current" ? (
          <HeroDirections direction={hero} />
        ) : (
          <>
            {/* Fills the screen. The top padding is the header's 56px more than the bottom, so the
            content centers in the space under the header. */}
            <section
              className={cn(
                "flex min-h-svh flex-col items-center justify-center pb-14 pt-28 text-center",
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
          </>
        )}

        {draft.flow !== "current" ? (
          <FlowSections flow={draft.flow} className={PAGE_X} headingClassName={SECTION_HEADING} />
        ) : (
          <>
            {draft.homeCooks && (
              <HomeCooksSection className={PAGE_X} headingClassName={SECTION_HEADING} />
            )}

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

            {draft.examples !== "off" && (
              <ExampleRecipesSection
                layout={draft.examples}
                className={PAGE_X}
                headingClassName={SECTION_HEADING}
              />
            )}

            <ImportSection className={PAGE_X} headingClassName={SECTION_HEADING} />

            <section
              id="features"
              aria-labelledby="features-heading"
              className={cn("scroll-mt-6 py-20 sm:py-32", PAGE_X)}
            >
              <h2 id="features-heading" className={SECTION_HEADING}>
                <StickerHeading text={PRODUCT_COPY.featuresHeading}>
                  Cook{" "}
                  <InlineSticker icon="knife" rotate={-6} size={1.25} align={-0.4} gap={-0.14} />{" "}
                  from the <InlineSticker icon="book" rotate={8} gap={-0.04} /> recipe,
                  <br />
                  not the blog post
                </StickerHeading>
              </h2>
              <FeatureExplorer layout={draft.features} />
            </section>

            {draft.assistant && (
              <AssistantSection className={PAGE_X} headingClassName={SECTION_HEADING} />
            )}
          </>
        )}

        <section
          id={ABOUT_SECTION_ID}
          aria-labelledby="about-heading"
          className={cn("scroll-mt-6 py-20 sm:py-28", PAGE_X)}
        >
          {/* The block is the animated unit; the section (and its #about anchor) never moves. */}
          <div
            ref={noteRef}
            className={cn("mx-auto", draft.about === "letter" ? "max-w-[540px]" : "max-w-[620px]")}
          >
            {draft.about === "letter" ? (
              <AboutLetter />
            ) : (
              <>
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
              </>
            )}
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

      {HomepageLayoutDial && (
        <HomepageLayoutDial onConfigChange={setClosing} onDraftChange={setDraft} />
      )}
      {SunsetNoteMotionDial && (
        <SunsetNoteMotionDial onConfigChange={setNoteConfig} onReplay={replayNote} />
      )}
      {accountsEnabled && <BetaAuthModal open={authOpen} onOpenChange={setAuthOpen} />}
    </div>
  );
}
