"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type Ref } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform, type MotionStyle } from "motion/react";
import { AboutSignoff } from "@/components/AboutSignoff";
import { BetaAuthModal } from "@/components/BetaAuthModal";
import { TryItNowButton } from "@/components/LandingAuthCta";
import { InlineSticker, NoteStickers } from "@/components/NoteStickers";
import {
  ExampleRecipesSection,
  type CardLook,
  type RecipesLayout,
} from "@/components/homepage/ExampleRecipesSection";
import { HomepageHero } from "@/components/homepage/HomepageHero";
import { MotionSpeed } from "@/components/homepage/motion-speed";
import { StepSections } from "@/components/homepage/StepSections";
import { accountsEnabled } from "@/lib/accounts";
import { useAppAccess } from "@/hooks/useAppAccess";
import { KnifeSticker } from "@/components/KnifeSticker";
import { NegiSticker } from "@/components/NegiSticker";
import { PopUpAdSticker } from "@/components/PopUpAdSticker";
import { PublicBrand, PublicFooterNav } from "@/components/PublicPage";
import { WhoMadeIt } from "@/components/WhoMadeIt";
import {
  ABOUT_NOTE,
  ABOUT_SECTION_ID,
  NEGI_STUDIO_URL,
  PRODUCT_COPY,
  type CopySegment,
} from "@/lib/product-copy";
import type { BrandIconId } from "@/lib/brand-icons";
import { cn } from "@/lib/utils";
import { developerFeedbackToolsEnabled } from "@/lib/features";
import { useLightOnly } from "@/hooks/useLightOnly";
import { useReducedMotionSetting } from "@/hooks/useReducedMotionSetting";
import { useNoteEntrance } from "@/hooks/useNoteEntrance";
import { NOTE_ENTRANCE_DEFAULTS, type NoteEntranceConfig } from "@/lib/sunset-note-motion";
import { sunsetPaletteStyle } from "@/lib/sunset-edge-colors";
import { useSunsetEdgeColors } from "@/hooks/useSunsetEdgeColors";

// Tuning controls for local dev and Vercel preview/staging builds. Both values
// are inlined at build time, so production builds drop this import entirely
// and ship only the defaults.
const HomepageDial =
  (process.env.NODE_ENV === "development" || process.env.MIZEN_MOTION_TUNING === "true") &&
  developerFeedbackToolsEnabled
    ? dynamic(() => import("@/components/homepage/HomepageDial"), { ssr: false })
    : null;

/** Same weight and color as the text around it, marked only by its underline. */
const NOTE_LINK =
  "rounded-sm underline decoration-stone-900/30 decoration-1 underline-offset-[3px] outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring";

const PAGE_X =
  "pl-[max(1.5rem,env(safe-area-inset-left))] pr-[max(1.5rem,env(safe-area-inset-right))] sm:pl-[max(2rem,env(safe-area-inset-left))] sm:pr-[max(2rem,env(safe-area-inset-right))]";

const SECTION_HEADING =
  "whitespace-pre-line text-balance text-center font-serif text-[length:calc(clamp(30px,4.6vw,44px)*var(--home-heading,1))] font-semibold leading-[1.2] tracking-[-0.02em] text-stone-950";

const PRIMARY_CTA =
  "inline-flex h-11 items-center justify-center rounded-full bg-stone-900 px-6 font-sans text-[15px] font-semibold text-white hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mizen-blue transition-none";

/** Switches the corner button to white by what is behind it (see useSunsetEdgeColors). */
const CORNER_CTA =
  "pointer-events-auto shadow-[0_4px_14px_-4px_rgb(28_25_23/0.35)] transition-colors duration-200 group-data-on-sky/corner:bg-white group-data-on-sky/corner:text-stone-900 group-data-on-sky/corner:hover:bg-stone-100 group-data-on-sky/corner:focus-visible:outline-white";

// The footer text blends from dark to white as the sky fades in behind it
// (--sky-fade runs 0 → 1), so it reads on the white page mid-scroll.
const FOOTER_TEXT =
  "font-sans text-sm font-medium text-[color:color-mix(in_srgb,rgb(255_255_255/0.9)_calc(var(--sky-fade,1)*100%),#57534e)]";

// Hover follows the sky like the resting color: full white on the blue, near
// black on the white page, with an underline so the change reads on both.
const FOOTER_LINK_HOVER =
  "underline-offset-4 decoration-current/60 hover:underline hover:text-[color:color-mix(in_srgb,#fff_calc(var(--sky-fade,1)*100%),#1c1917)]";

const HEADER_LINK =
  "whitespace-nowrap rounded-md bg-transparent px-0 py-1 font-sans text-[15px] font-semibold text-stone-400 hover:bg-transparent hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mizen-blue transition-none";
// The header sits on the hero's sky, where gray links are too faint.
const SKY_LINK = "text-[#234d6e] hover:text-stone-950";

/**
 * Without accounts, the page invites people straight into the app. With accounts,
 * people sign in first.
 */
function PrimaryCta({ className, onSignIn }: { className?: string; onSignIn: () => void }) {
  const { inApp, loading } = useAppAccess();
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
  if (accountsEnabled) {
    return (
      <button type="button" onClick={onSignIn} className={cn(PRIMARY_CTA, className)}>
        Sign in
      </button>
    );
  }
  return (
    <TryItNowButton className={cn(PRIMARY_CTA, className)}>{PRODUCT_COPY.ctaButton}</TryItNowButton>
  );
}

/** The hero's button. Says when it is on screen, so the corner one can wait. */
function HeroCta({
  className,
  onSignIn,
  onInView,
}: {
  className?: string;
  onSignIn: () => void;
  onInView: (inView: boolean) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Motion's useInView never reports an element that starts off screen, so this watches directly.
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      onInView(entries[entries.length - 1].isIntersecting);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [onInView]);
  return (
    // Flex, so the button and the space held for it while it loads are the same height.
    <div ref={ref} data-hero-cta className={cn("flex", className)}>
      <PrimaryCta onSignIn={onSignIn} />
    </div>
  );
}

/** The button again at the top right, from when the hero's scrolls away to the end of the page. */
function CornerCta({
  ref,
  show,
  onSignIn,
}: {
  ref: Ref<HTMLDivElement>;
  show: boolean;
  onSignIn: () => void;
}) {
  const reduceMotion = useReducedMotionSetting();
  const hidden = { opacity: 0, y: reduceMotion ? 0 : -12 };
  return (
    <div
      ref={ref}
      data-corner-cta
      className={cn(
        "group/corner pointer-events-none fixed inset-x-0 top-0 z-20 mx-auto flex w-full max-w-[1200px] justify-end pt-[max(1.5rem,env(safe-area-inset-top))]",
        PAGE_X
      )}
    >
      <AnimatePresence>
        {show && (
          <motion.div
            initial={hidden}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.23, 1, 0.32, 1] } }}
            exit={{ ...hidden, transition: { duration: 0.15, ease: [0.25, 0.46, 0.45, 0.94] } }}
          >
            <PrimaryCta onSignIn={onSignIn} className={CORNER_CTA} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Each sticker's artwork is about 1.45em on its longest side, centered on the text, with
 * the same outline. The files differ in shape and empty space, so their sizes do too.
 */
const NOTE_STICKERS: Partial<Record<BrandIconId, { size: number; align: number; gap: number }>> = {
  "pop-up-ad": { size: 1.2, align: -0.06, gap: 0.04 },
  knife: { size: 1.7, align: -0.31, gap: -0.16 },
  "negi-studio": { size: 1.5, align: -0.21, gap: 0.04 },
};

function NoteSegments({ segments }: { segments: CopySegment[] }) {
  return segments.map((segment, i) => {
    if (typeof segment === "string") return segment;
    const { text, href, sticker } = segment;
    const phrase = href ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={NOTE_LINK}>
        {text}
      </a>
    ) : (
      text
    );
    if (!sticker) return <Fragment key={i}>{phrase}</Fragment>;
    const stickerProps = {
      rotate: -6,
      outline: 0.1,
      // Keeps the taller ones from pushing the lines apart.
      className: "-my-[0.3em]",
      ...NOTE_STICKERS[sticker],
    };
    // These three each have an easter egg. The knife draws its own words, to chop them.
    if (sticker === "knife") {
      return (
        <span key={i} className="whitespace-nowrap">
          <KnifeSticker {...stickerProps} text={text} href={href} linkClassName={NOTE_LINK} />
        </span>
      );
    }
    const Sticker =
      sticker === "pop-up-ad" ? PopUpAdSticker : sticker === "negi-studio" ? NegiSticker : null;
    return (
      <span key={i} className="whitespace-nowrap">
        {Sticker ? (
          <Sticker {...stickerProps} />
        ) : (
          <InlineSticker icon={sticker} {...stickerProps} />
        )}{" "}
        {phrase}
      </span>
    );
  });
}

export function ProductHomepage() {
  const [authOpen, setAuthOpen] = useState(false);
  const openAuth = useCallback(() => setAuthOpen(true), []);
  const [heroCtaInView, setHeroCtaInView] = useState(true);
  const noteRef = useRef<HTMLDivElement>(null);
  const noteConfigRef = useRef<NoteEntranceConfig>(NOTE_ENTRANCE_DEFAULTS);
  const getNoteConfig = useCallback(() => noteConfigRef.current, []);
  const setNoteConfig = useCallback((config: NoteEntranceConfig) => {
    noteConfigRef.current = config;
  }, []);
  const { replay: replayNote } = useNoteEntrance(noteRef, getNoteConfig);
  // For the tuning panel. A new run remounts the animated parts, so they start over.
  const [run, setRun] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [recipesLayout, setRecipesLayout] = useState<RecipesLayout>("carousel");
  const [cardLook, setCardLook] = useState<CardLook>("picture");
  const replayAll = useCallback(() => {
    setRun((current) => current + 1);
    replayNote();
  }, [replayNote]);

  // The blue sky fades in as the closing section scrolls into view, and is
  // fully blue once that section's top reaches the middle of the screen.
  // Safari's bars follow it on phones.
  const pageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const cornerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotionSetting();
  const { scrollYProgress: bottomProgress } = useScroll({
    target: bottomRef,
    offset: ["start end", "start 50%"],
  });
  const skyOpacity = useTransform(bottomProgress, [0, 1], [0, 1]);
  useLightOnly();
  useSunsetEdgeColors({ page: pageRef, hero: heroRef, sky: skyRef, corner: cornerRef });

  return (
    <div
      ref={pageRef}
      style={sunsetPaletteStyle}
      className="landing-scroll relative flex min-h-screen flex-1 flex-col bg-[var(--sunset-base)] text-stone-900"
    >
      <motion.div
        ref={skyRef}
        aria-hidden
        style={{ opacity: reduceMotion ? 1 : skyOpacity }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[1380px] bg-[image:var(--sunset-sky)] will-change-[opacity]"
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
            <Link href="/faq" className={cn(HEADER_LINK, SKY_LINK)}>
              FAQ
            </Link>
            <Link href="/changelog" className={cn(HEADER_LINK, SKY_LINK)}>
              Changelog
            </Link>
          </nav>
        </div>
      </header>
      <CornerCta ref={cornerRef} show={!heroCtaInView} onSignIn={openAuth} />

      {/* Content sits above the sky layer. */}
      <div className="relative flex flex-1 flex-col">
        {/* The closing section and footer sit outside, in the block the sky fades in behind. */}
        <main>
          <MotionSpeed value={speed}>
            <Fragment key={run}>
              <HomepageHero
                ref={heroRef}
                action={
                  <HeroCta className="mt-8" onSignIn={openAuth} onInView={setHeroCtaInView} />
                }
              />
              <StepSections className={PAGE_X} headingClassName={SECTION_HEADING} />
              <ExampleRecipesSection
                layout={recipesLayout}
                cardLook={cardLook}
                className={PAGE_X}
                headingClassName={SECTION_HEADING}
              />
            </Fragment>
          </MotionSpeed>

          <section
            id={ABOUT_SECTION_ID}
            aria-labelledby="about-heading"
            className={cn(
              // A screen of its own, so the note is read before the sky and the button arrive.
              "flex min-h-svh flex-col justify-center py-[calc(8rem*var(--home-spacing,1))]",
              PAGE_X
            )}
          >
            {/* The block is the animated unit; the section (and its #about anchor) never moves. */}
            <div ref={noteRef} className="mx-auto w-full max-w-[544px]">
              <h2 id="about-heading" className="sr-only">
                {PRODUCT_COPY.aboutHeading}
              </h2>
              <div className="space-y-7 text-pretty font-sans text-[17px] leading-7 text-stone-900">
                {ABOUT_NOTE.map((paragraph, i) => (
                  <p key={i}>
                    <NoteSegments segments={paragraph} />
                  </p>
                ))}
                <AboutSignoff />
              </div>
            </div>
          </section>
        </main>

        {/* Scroll target for the sky fade: the closing section (when shown) and footer. */}
        <motion.div
          ref={bottomRef}
          style={{ "--sky-fade": reduceMotion ? 1 : skyOpacity } as unknown as MotionStyle}
          className="mt-auto flex min-h-svh flex-col"
        >
          {!accountsEnabled && (
            <section
              aria-labelledby="try-heading"
              className={cn(
                "flex flex-1 flex-col justify-center overflow-x-clip py-[calc(3rem*var(--home-spacing,1))] sm:py-[calc(4rem*var(--home-spacing,1))]",
                PAGE_X
              )}
            >
              {/* Stickers scatter around this box, as they do around the note on prod. */}
              <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center py-16 text-center sm:py-28">
                <NoteStickers key={run} />
                <h2 id="try-heading" className={SECTION_HEADING}>
                  {PRODUCT_COPY.closingHeading}
                </h2>
                <PrimaryCta className="mt-8" onSignIn={openAuth} />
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
                borderColor="border-[#2F8FE8]"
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

      {HomepageDial && (
        <HomepageDial
          pageRef={pageRef}
          onReplay={replayAll}
          onSpeedChange={setSpeed}
          onNoteChange={setNoteConfig}
          onRecipesLayoutChange={setRecipesLayout}
          onCardLookChange={setCardLook}
        />
      )}
      {accountsEnabled && <BetaAuthModal open={authOpen} onOpenChange={setAuthOpen} />}
    </div>
  );
}
