"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import AltArrowDown from "@solar-icons/react/csr/arrows/AltArrowDown";
import AltArrowLeft from "@solar-icons/react/csr/arrows/AltArrowLeft";
import AltArrowRight from "@solar-icons/react/csr/arrows/AltArrowRight";
import CloseCircle from "@solar-icons/react/csr/ui/CloseCircle";
import Camera from "@solar-icons/react/csr/video/Camera";
import NotesMinimalistic from "@solar-icons/react/csr/notes/NotesMinimalistic";
import PenNewSquare from "@solar-icons/react/csr/messages/PenNewSquare";
import Share from "@solar-icons/react/csr/ui/Share";
import Ruler from "@solar-icons/react/csr/tools/Ruler";
import UsersGroupRounded from "@solar-icons/react/csr/users/UsersGroupRounded";
import { FeatureThumbnail } from "@/components/FeatureThumbnails";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { FEATURE_DETAILS } from "@/lib/feature-details";
import type { FeaturesLayout } from "@/lib/homepage-layout";
import { PRODUCT_FEATURES, type ProductFeature } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

type FeatureId = ProductFeature["id"];

const FEATURE_ICONS: Record<FeatureId, typeof Camera> = {
  photo: Camera,
  servings: UsersGroupRounded,
  units: Ruler,
  "prep-notes": NotesMinimalistic,
  edit: PenNewSquare,
  link: Share,
};

const DESKTOP = "(min-width: 913px)";
const EASE = [0.165, 0.84, 0.44, 1] as const;
const ICON = "text-stone-500 dark:text-stone-400";
const TITLE = "font-sans text-[17px] font-medium text-stone-950 dark:text-stone-50";
const BODY = "font-sans text-[17px] leading-7 text-stone-500 dark:text-stone-400";
const STAGE = "rounded-2xl bg-stone-100 dark:bg-stone-900/60";
const ROUND_BUTTON =
  "flex size-11 items-center justify-center rounded-full text-stone-500 transition-none hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-50";

function Details({ id, className }: { id: FeatureId; className?: string }) {
  return (
    <ul className={cn("space-y-3", BODY, className)}>
      {FEATURE_DETAILS[id].map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );
}

function StaticGrid({ className }: { className?: string }) {
  return (
    <ul
      className={cn(
        "mx-auto mt-14 grid max-w-[960px] gap-x-12 gap-y-10 sm:mt-20 sm:gap-y-14 md:grid-cols-3",
        className
      )}
    >
      {PRODUCT_FEATURES.map((feature) => {
        const Icon = FEATURE_ICONS[feature.id];
        return (
          <li key={feature.id}>
            <Icon size={28} aria-hidden className={ICON} />
            <h3 className={cn("mt-5", TITLE)}>{feature.title}</h3>
            <p className={cn("mt-1.5", BODY)}>{feature.body}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** Keeps an element at the same place on screen while content above it changes height. */
function holdInPlace(element: HTMLElement, duration: number) {
  const top = element.getBoundingClientRect().top;
  const end = performance.now() + duration;
  let stopped = false;
  const stop = () => {
    stopped = true;
  };
  window.addEventListener("wheel", stop, { once: true, passive: true });
  window.addEventListener("touchmove", stop, { once: true, passive: true });
  const tick = () => {
    const delta = element.getBoundingClientRect().top - top;
    if (!stopped && Math.abs(delta) > 0.5) window.scrollBy({ top: delta, behavior: "instant" });
    if (!stopped && performance.now() < end) requestAnimationFrame(tick);
    else {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    }
  };
  requestAnimationFrame(tick);
}

/** A: hover or keyboard focus dims the rest; a click opens a close-up under that row. */
function ExpandLayout() {
  const columns = useMediaQuery(DESKTOP) ? 3 : 1;
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState<FeatureId | null>(null);
  const [open, setOpen] = useState<FeatureId | null>(null);
  const openIndex = PRODUCT_FEATURES.findIndex((feature) => feature.id === open);
  const openRow = openIndex < 0 ? -1 : Math.floor(openIndex / columns);
  const duration = reduceMotion ? 0 : 0.35;

  return (
    <ul
      onPointerLeave={() => setHovered(null)}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(null);
      }}
      className="mx-auto mt-14 grid max-w-[960px] gap-x-12 sm:mt-20 md:grid-cols-3"
    >
      {PRODUCT_FEATURES.map((feature, index) => {
        const Icon = FEATURE_ICONS[feature.id];
        const row = Math.floor(index / columns);
        const isOpen = open === feature.id;
        const dimmed = (hovered ?? open) !== null && hovered !== feature.id && !isOpen;
        const endsRow = index % columns === columns - 1 || index === PRODUCT_FEATURES.length - 1;
        return (
          <Fragment key={feature.id}>
            <li
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setHovered(feature.id);
              }}
              onFocus={(event) => {
                if (event.target.matches(":focus-visible")) setHovered(feature.id);
              }}
              onBlur={() => setHovered(null)}
              className={cn(
                "group relative rounded-xl py-5 transition-opacity duration-150 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-ring has-[button:focus-visible]:ring-offset-8 sm:py-7",
                dimmed && "opacity-35"
              )}
            >
              <Icon
                size={28}
                aria-hidden
                className={cn(ICON, isOpen && "text-stone-950 dark:text-stone-50")}
              />
              <h3 className={cn("mt-5", TITLE)}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? `feature-panel-${row}` : undefined}
                  onClick={(event) => {
                    if (open && !isOpen && openRow !== row) {
                      holdInPlace(event.currentTarget, duration * 1000 + 100);
                    }
                    setOpen(isOpen ? null : feature.id);
                  }}
                  className="flex w-full cursor-pointer items-center gap-1.5 text-left outline-none after:absolute after:inset-0"
                >
                  {feature.title}
                  <AltArrowDown
                    size={16}
                    aria-hidden
                    className={cn(
                      "text-stone-400 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100",
                      isOpen && "rotate-180 md:opacity-100"
                    )}
                  />
                </button>
              </h3>
              <p className={cn("mt-1.5", BODY)}>{feature.body}</p>
            </li>
            {endsRow && (
              <AnimatePresence initial={false}>
                {open && openRow === row && (
                  <motion.li
                    key="panel"
                    id={`feature-panel-${row}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration, ease: EASE }}
                    className="overflow-hidden md:col-span-3"
                  >
                    <motion.div
                      key={open}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: reduceMotion ? 0 : 0.2 }}
                      className={cn(
                        "mb-6 grid items-center gap-8 p-4 md:h-[388px] md:grid-cols-2 md:gap-12 md:pl-12",
                        STAGE
                      )}
                    >
                      <Details id={open} className="px-1 pt-2 md:p-0" />
                      <FeatureThumbnail id={open} className="h-[320px] rounded-xl md:h-full" />
                    </motion.div>
                  </motion.li>
                )}
              </AnimatePresence>
            )}
          </Fragment>
        );
      })}
    </ul>
  );
}

type Spot = { x: number; y: number; height: number };

/** B: a click fades the rest, and a close-up fills the space they leave. */
function FocusLayout() {
  const desktop = useMediaQuery(DESKTOP);
  const reduceMotion = useReducedMotion();
  const [selected, setSelected] = useState<FeatureId | null>(null);
  const [switched, setSwitched] = useState(false);
  const [spot, setSpot] = useState<Spot>({ x: 0, y: 0, height: 0 });
  const [stageHeight, setStageHeight] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const items = useRef(new Map<FeatureId, HTMLLIElement>());
  const returnTo = useRef<FeatureId | null>(null);
  const index = PRODUCT_FEATURES.findIndex((feature) => feature.id === selected);

  const measure = (id: FeatureId) => {
    const element = items.current.get(id);
    if (element) {
      setSpot({ x: -element.offsetLeft, y: -element.offsetTop, height: element.offsetHeight });
    }
  };

  const select = (id: FeatureId, isSwitch: boolean) => {
    measure(id);
    setSwitched(isSwitch);
    setSelected(id);
  };

  const close = () => {
    returnTo.current = selected;
    setSwitched(false);
    setSelected(null);
  };

  const step = (by: number) => {
    const count = PRODUCT_FEATURES.length;
    select(PRODUCT_FEATURES[(index + by + count) % count].id, true);
  };

  // Resizing moves the grid, so the slide distance has to be measured again.
  useEffect(() => {
    if (!selected || !rootRef.current) return;
    const observer = new ResizeObserver(() => {
      measure(selected);
      if (stageRef.current) setStageHeight(stageRef.current.offsetHeight);
    });
    observer.observe(rootRef.current);
    if (stageRef.current) observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, [selected]);

  useLayoutEffect(() => {
    if (stageRef.current) setStageHeight(stageRef.current.offsetHeight);
  }, [selected]);

  // Phones: the list collapses to one feature, so bring the reader along with it.
  useEffect(() => {
    if (selected) {
      if (!desktop && !switched) {
        rootRef.current?.scrollIntoView({
          block: "start",
          behavior: reduceMotion ? "instant" : "smooth",
        });
      }
      return;
    }
    const previous = returnTo.current;
    returnTo.current = null;
    if (!previous) return;
    const item = items.current.get(previous);
    item?.querySelector("button")?.focus({ preventScroll: true });
    if (!desktop) item?.scrollIntoView({ block: "center", behavior: "instant" });
    // Only a change of selection should move the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const slide = reduceMotion ? 0 : 0.45;

  return (
    <div
      ref={rootRef}
      onKeyDown={(event) => {
        if (selected && event.key === "Escape") close();
      }}
      style={selected && !desktop ? { height: spot.height + 20 + stageHeight } : undefined}
      className={cn(
        "relative mx-auto mt-14 max-w-[960px] scroll-mt-8 sm:mt-20",
        selected && !desktop && "overflow-hidden"
      )}
    >
      <ul className="grid gap-x-12 gap-y-10 sm:gap-y-14 md:grid-cols-3">
        {PRODUCT_FEATURES.map((feature) => {
          const Icon = FEATURE_ICONS[feature.id];
          const active = selected === feature.id;
          const hidden = selected !== null && !active;
          return (
            <motion.li
              key={feature.id}
              ref={(element) => {
                if (element) items.current.set(feature.id, element);
                else items.current.delete(feature.id);
              }}
              inert={hidden}
              initial={false}
              animate={{
                x: active ? spot.x : 0,
                y: active ? spot.y : 0,
                opacity: hidden ? 0 : 1,
              }}
              transition={{
                // Switching swaps features in place; only the first pick travels.
                x: {
                  duration: switched || hidden ? 0 : slide,
                  delay: hidden ? 0.2 : 0,
                  ease: EASE,
                },
                y: {
                  duration: switched || hidden ? 0 : slide,
                  delay: hidden ? 0.2 : 0,
                  ease: EASE,
                },
                opacity: {
                  duration: reduceMotion ? 0 : 0.2,
                  delay: selected === null && !reduceMotion ? 0.12 : 0,
                },
              }}
              className={cn(
                "group relative self-start rounded-xl has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-ring has-[button:focus-visible]:ring-offset-8",
                active && "z-10"
              )}
            >
              <Icon size={28} aria-hidden className={ICON} />
              <h3 className={cn("mt-5", TITLE)}>
                <button
                  type="button"
                  aria-expanded={active}
                  onClick={() => (active ? close() : select(feature.id, false))}
                  className="flex w-full cursor-pointer items-center gap-1 text-left outline-none after:absolute after:inset-0"
                >
                  {feature.title}
                  {!active && (
                    <AltArrowRight
                      size={16}
                      aria-hidden
                      className="text-stone-400 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
                    />
                  )}
                </button>
              </h3>
              <p className={cn("mt-1.5", BODY)}>{feature.body}</p>
            </motion.li>
          );
        })}
      </ul>

      <AnimatePresence>
        {selected && (
          <motion.div
            key="stage"
            ref={stageRef}
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: reduceMotion ? 0 : 0.25, delay: reduceMotion ? 0 : 0.18 },
            }}
            exit={{ opacity: 0, transition: { duration: reduceMotion ? 0 : 0.12 } }}
            style={desktop ? undefined : { top: spot.height + 20 }}
            className="absolute inset-x-0 grid gap-6 md:inset-0 md:grid-cols-3 md:gap-12"
          >
            <div
              className="flex flex-col gap-6"
              style={desktop ? { paddingTop: spot.height + 20 } : undefined}
            >
              <motion.div
                key={selected}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                // Wait for the picked feature to slide clear of this text.
                transition={{
                  duration: reduceMotion ? 0 : 0.2,
                  delay: reduceMotion || switched ? 0 : 0.3,
                }}
              >
                <Details id={selected} />
              </motion.div>
              <div className="order-last -ml-3 flex items-center md:mt-auto">
                <button
                  type="button"
                  aria-label="Previous feature"
                  onClick={() => step(-1)}
                  className={ROUND_BUTTON}
                >
                  <AltArrowLeft size={20} aria-hidden />
                </button>
                <span
                  className={cn("min-w-12 text-center text-sm tabular-nums", ICON)}
                  aria-live="polite"
                >
                  {index + 1} of {PRODUCT_FEATURES.length}
                </span>
                <button
                  type="button"
                  aria-label="Next feature"
                  onClick={() => step(1)}
                  className={ROUND_BUTTON}
                >
                  <AltArrowRight size={20} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={close}
                  className={cn(
                    ROUND_BUTTON,
                    "ml-auto w-auto gap-1.5 whitespace-nowrap px-3 md:-mr-3 md:px-2 font-sans text-sm"
                  )}
                >
                  <CloseCircle size={20} aria-hidden />
                  Show all
                </button>
              </div>
            </div>
            <FeatureThumbnail
              key={selected}
              id={selected}
              className="row-start-1 h-[330px] rounded-2xl md:col-span-2 md:row-auto md:h-auto"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * C: a side-scrolling row of cards, each with a close-up of the app. On larger screens the
 * first card lines up with the page's 960px column and the row runs off both edges.
 */
function SwipeList() {
  const scrollerRef = useRef<HTMLUListElement>(null);
  const reduceMotion = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const count = PRODUCT_FEATURES.length;

  const cardStep = () => {
    const cards = scrollerRef.current?.children;
    if (!cards || cards.length < 2) return 1;
    return (cards[1] as HTMLElement).offsetLeft - (cards[0] as HTMLElement).offsetLeft;
  };

  // Counts from the real position, since several cards fit at once on desktop
  // and the row stops scrolling before the last ones reach the left edge.
  const go = (by: number) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const step = cardStep();
    scroller.scrollTo({
      left: (Math.round(scroller.scrollLeft / step) + by) * step,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  };

  return (
    <div className="mt-12 md:mt-20">
      <ul
        ref={scrollerRef}
        tabIndex={0}
        aria-label="Features"
        onScroll={(event) => {
          const { scrollLeft, scrollWidth, clientWidth } = event.currentTarget;
          const ended = scrollLeft + clientWidth >= scrollWidth - 2;
          setAtEnd(ended);
          setCurrent(
            ended
              ? count - 1
              : Math.max(0, Math.min(count - 1, Math.round(scrollLeft / cardStep())))
          );
        }}
        className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto overscroll-x-contain px-6 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-[max(2rem,calc(50%-480px))] sm:px-[max(2rem,calc(50%-448px))] md:gap-5 [&::-webkit-scrollbar]:hidden"
      >
        {PRODUCT_FEATURES.map((feature) => (
          <li
            key={feature.id}
            className="flex w-[84%] max-w-[360px] shrink-0 snap-start flex-col md:w-[400px] md:max-w-none"
          >
            <FeatureThumbnail id={feature.id} className="h-[330px] rounded-2xl md:h-[380px]" />
            <h3 className={cn("mt-5 px-1", TITLE)}>{feature.title}</h3>
            <p className={cn("mt-1 px-1", BODY)}>{feature.body}</p>
          </li>
        ))}
      </ul>
      <div className="mx-auto mt-6 flex max-w-[960px] items-center justify-between md:mt-8 md:justify-end">
        <div aria-hidden className="flex gap-1.5 px-1 md:hidden">
          {PRODUCT_FEATURES.map((feature, i) => (
            <span
              key={feature.id}
              className={cn(
                "h-1.5 rounded-full transition-[width] duration-200 motion-reduce:transition-none",
                i === current
                  ? "w-5 bg-stone-800 dark:bg-stone-200"
                  : "w-1.5 bg-stone-300 dark:bg-stone-600"
              )}
            />
          ))}
        </div>
        <div className="-mr-2 flex">
          <button
            type="button"
            aria-label="Previous feature"
            disabled={current === 0}
            onClick={() => go(-1)}
            className={cn(ROUND_BUTTON, "disabled:opacity-30")}
          >
            <AltArrowLeft size={20} aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next feature"
            disabled={atEnd}
            onClick={() => go(1)}
            className={cn(ROUND_BUTTON, "disabled:opacity-30")}
          >
            <AltArrowRight size={20} aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

const COLLAPSED_HEIGHT = 340;

/** D, phones: a compact list that fades out until the reader asks for the rest. */
function ShowMoreList() {
  const [expanded, setExpanded] = useState(false);
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  return (
    <div ref={rootRef} className="mt-12 scroll-mt-32 md:hidden">
      <motion.div
        initial={false}
        animate={{ height: expanded ? "auto" : COLLAPSED_HEIGHT }}
        transition={{ duration: reduceMotion ? 0 : 0.4, ease: EASE }}
        style={{ height: COLLAPSED_HEIGHT }}
        id="feature-list"
        className={cn(
          "overflow-hidden",
          !expanded && "[mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
        )}
      >
        <ul className="space-y-7">
          {PRODUCT_FEATURES.map((feature) => {
            const Icon = FEATURE_ICONS[feature.id];
            return (
              <li key={feature.id} className="flex gap-4">
                <Icon size={24} aria-hidden className={cn("mt-0.5 shrink-0", ICON)} />
                <div>
                  <h3 className={TITLE}>{feature.title}</h3>
                  <p className={cn("mt-0.5", BODY)}>{feature.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </motion.div>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="feature-list"
        onClick={() => {
          setExpanded(!expanded);
          if (expanded) {
            rootRef.current?.scrollIntoView({
              block: "start",
              behavior: reduceMotion ? "instant" : "smooth",
            });
          }
        }}
        className="mx-auto mt-6 flex min-h-11 items-center gap-1.5 rounded-full bg-stone-100 px-5 font-sans text-[15px] font-medium text-stone-800 transition-none hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
      >
        {expanded ? "Show less" : `Show all ${PRODUCT_FEATURES.length}`}
        <AltArrowDown size={16} aria-hidden className={cn(expanded && "rotate-180")} />
      </button>
    </div>
  );
}

const [LEAD, ...SUPPORTING] = PRODUCT_FEATURES;
const HAIRLINE = "border-stone-200 dark:border-stone-800";

const BOARD =
  "mx-auto max-w-[960px] overflow-hidden rounded-[20px] border bg-white dark:bg-stone-950";

function LeadFeature({ feature }: { feature: ProductFeature }) {
  return (
    <div className="p-2.5">
      <FeatureThumbnail id={feature.id} wide className="h-[330px] rounded-[10px] md:h-[480px]" />
      <BoardCaption feature={feature} />
    </div>
  );
}

/** Features in pairs, with an odd last one across the full width. On phones, a row to swipe. */
function FeaturePairs({ features, className }: { features: ProductFeature[]; className?: string }) {
  const desktop = useMediaQuery(DESKTOP);
  return (
    <ul
      aria-label="More features"
      // The row scrolls sideways only on phones, so only there does it take keyboard focus.
      tabIndex={desktop ? undefined : 0}
      className={cn(
        "flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:grid md:grid-cols-2 md:overflow-visible [&::-webkit-scrollbar]:hidden",
        HAIRLINE,
        className
      )}
    >
      {features.map((feature, index) => (
        <li
          key={feature.id}
          className={cn(
            "w-[86%] shrink-0 snap-start border-r p-2.5 last:border-r-0 md:w-auto md:even:border-r-0 md:[&:nth-child(n+3)]:border-t md:last:odd:col-span-2",
            HAIRLINE
          )}
        >
          <FeatureThumbnail
            id={feature.id}
            wide={desktop && index === features.length - 1 && index % 2 === 0}
            className="h-[330px] rounded-[10px] md:h-[360px]"
          />
          <BoardCaption feature={feature} />
        </li>
      ))}
    </ul>
  );
}

/** One bordered board: a leading feature across the top, the rest below it. */
function BoardLayout() {
  return (
    <div className={cn(BOARD, "mt-12 sm:mt-20", HAIRLINE)}>
      <LeadFeature feature={LEAD} />
      <FeaturePairs features={SUPPORTING} className="border-t" />
    </div>
  );
}

const featureById = (id: FeatureId) => PRODUCT_FEATURES.find((feature) => feature.id === id)!;

/** The board without a leading feature, for the draft page flows. */
export function FeatureBoard({ ids }: { ids: FeatureId[] }) {
  return (
    <div className={cn(BOARD, "mt-12 sm:mt-16", HAIRLINE)}>
      <FeaturePairs features={ids.map(featureById)} />
    </div>
  );
}

/** One feature on its own in the board's frame. */
export function FeatureCard({ id, className }: { id: FeatureId; className?: string }) {
  return (
    <div className={cn(BOARD, HAIRLINE, className)}>
      <LeadFeature feature={featureById(id)} />
    </div>
  );
}

function BoardCaption({ feature }: { feature: ProductFeature }) {
  return (
    <div className="px-3 pb-6 pt-5 md:px-4 md:pb-8">
      <h3 className={TITLE}>{feature.title}</h3>
      <p className={cn("mt-1", BODY)}>{feature.body}</p>
    </div>
  );
}

export function FeatureExplorer({ layout }: { layout: FeaturesLayout }) {
  if (layout === "board") return <BoardLayout />;
  if (layout === "expand") return <ExpandLayout />;
  if (layout === "focus") return <FocusLayout />;
  if (layout === "swipe") return <SwipeList />;
  if (layout === "static") return <StaticGrid />;
  return (
    <>
      <ShowMoreList />
      <StaticGrid className="hidden md:grid" />
    </>
  );
}
