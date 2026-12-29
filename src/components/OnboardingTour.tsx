"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { findTourTarget, markTourDone, readTourDone, TOUR_STEPS } from "@/lib/onboarding";

const TAP_AREA = "relative after:absolute after:inset-x-0 after:-inset-y-2 after:content-['']";

// Targets come and go: the photo button hides while a link is typed, and the
// sidebar swaps with the phone navigation when the window is resized.
function subscribeToPage(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["inert"],
  });
  window.addEventListener("resize", onChange);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", onChange);
  };
}

/**
 * A short, skippable tour of the home screen. It never takes focus or blocks the page,
 * so people can ignore it and paste a recipe straight away.
 */
export function OnboardingTour() {
  const [done, setDone] = useState(readTourDone);
  const [index, setIndex] = useState(0);
  const isMobile = useMediaQuery("(max-width: 767px)");
  const step = TOUR_STEPS[index];
  const isLast = index === TOUR_STEPS.length - 1;

  const anchor = useSyncExternalStore(
    subscribeToPage,
    useCallback(() => findTourTarget(step.target) ?? findTourTarget("add-recipe"), [step.target]),
    () => null
  );

  const finish = () => {
    markTourDone();
    setDone(true);
  };

  useEffect(() => {
    if (done || !anchor) return;
    anchor.setAttribute("data-tour-active", "");
    return () => anchor.removeAttribute("data-tour-active");
  }, [anchor, done]);

  const inNavigation = step.target === "search" || step.target === "settings";

  return (
    <Popover
      open={!done && anchor !== null}
      onOpenChange={(open, details) => {
        // Clicking elsewhere keeps the tour open, so trying what it describes doesn't end it.
        if (!open && details.reason === "escape-key") finish();
      }}
    >
      <PopoverContent
        anchor={anchor}
        side={inNavigation ? (isMobile ? "top" : "right") : "bottom"}
        align={step.target === "add-photo" ? "end" : inNavigation ? "center" : "start"}
        sideOffset={12}
        initialFocus={false}
        finalFocus={(closeType) =>
          closeType === "touch"
            ? false
            : (findTourTarget("add-recipe")?.querySelector("input") ?? false)
        }
        aria-label="Getting started"
        className="w-[min(18rem,calc(100vw-2rem))] rounded-xl border-stone-200 bg-white p-4 font-sans shadow-lg dark:border-stone-700 dark:bg-stone-900"
      >
        <div aria-live="polite">
          <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">{step.title}</p>
          <p className="mt-1 text-pretty text-sm leading-5 text-stone-600 dark:text-stone-300">
            {step.body}
          </p>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs font-medium tabular-nums text-stone-500 dark:text-stone-400">
            <span className="sr-only">Step </span>
            {index + 1}/{TOUR_STEPS.length}
          </span>
          <div className="flex items-center gap-1">
            {!isLast && (
              <Button type="button" variant="ghost" size="sm" className={TAP_AREA} onClick={finish}>
                Skip
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              className={TAP_AREA}
              onClick={() => (isLast ? finish() : setIndex(index + 1))}
            >
              {isLast ? "Done" : "Next"}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
