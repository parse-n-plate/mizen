"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { EmptyState } from "@/components/EmptyState";
import { Search } from "@/components/Search";
import { CookbookList } from "@/components/CookbookList";
import { LibrarySkeleton } from "@/components/LibrarySkeleton";
import { OnboardingTour } from "@/components/OnboardingTour";
import { MOBILE_NAV_CONTENT_BOTTOM_PAD } from "@/components/MobileBottomNav";
import { useRecipe } from "@/context/RecipeContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";
import type { SavedRecipe } from "@/lib/types";
import { listSavedRecipes } from "@/lib/recipe-store";
import { accountsEnabled } from "@/lib/accounts";
import { PRODUCT_COPY } from "@/lib/product-copy";

function HomeCollection() {
  const searchParams = useSearchParams();
  const onlyFavorites = searchParams.get("view") === "favorites";
  const { error, isLoading } = useRecipe();
  const [recipes, setRecipes] = useState<SavedRecipe[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [mobileLayoutBox, setMobileLayoutBox] = useState<{ height: number; top: number } | null>(
    null
  );

  useEffect(() => {
    const controller = new AbortController();
    listSavedRecipes(controller.signal)
      .then((data: SavedRecipe[]) => {
        if (!controller.signal.aborted) setRecipes(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError(true);
      });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    if (!isMobile) return;

    const viewport = window.visualViewport;
    if (!viewport) return;

    const syncLayoutBox = () => {
      setMobileLayoutBox({ height: viewport.height, top: viewport.offsetTop });
    };

    syncLayoutBox();
    viewport.addEventListener("resize", syncLayoutBox);
    viewport.addEventListener("scroll", syncLayoutBox);
    return () => {
      viewport.removeEventListener("resize", syncLayoutBox);
      viewport.removeEventListener("scroll", syncLayoutBox);
    };
  }, [isMobile]);

  useEffect(() => {
    const focusSearch = () => {
      if (window.location.hash !== "#search") return;
      const section = document.getElementById("search");
      const input = section?.querySelector("input");
      input?.focus({ preventScroll: true });
    };
    focusSearch();
    window.addEventListener("hashchange", focusSearch);
    return () => window.removeEventListener("hashchange", focusSearch);
  }, []);

  return (
    <div
      className="mx-auto flex h-full min-h-0 w-full max-w-3xl flex-col px-6"
      style={
        isMobile && mobileLayoutBox
          ? {
              height: mobileLayoutBox.height,
              maxHeight: mobileLayoutBox.height,
              marginTop: mobileLayoutBox.top,
            }
          : undefined
      }
    >
      <section
        id="search"
        aria-label="Add a recipe"
        className="shrink-0 scroll-mt-6 bg-[#FAFAF9] pb-8 pt-8 dark:bg-stone-950"
      >
        <Search fullWidth />
        {isLoading && (
          <p role="status" className="mt-3 text-sm text-stone-500">
            Adding your recipe...
          </p>
        )}
        {error && (
          <p role="alert" className="mt-3 text-sm text-red-500">
            {error}
          </p>
        )}
      </section>
      <section
        aria-label="Saved recipes"
        className={cn(
          // The top padding leaves room for the tour's outline, which this container would clip.
          "-mx-3 -mt-2 flex min-h-0 min-w-0 flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto overscroll-y-contain px-3 pt-2",
          MOBILE_NAV_CONTENT_BOTTOM_PAD,
          "md:pb-12"
        )}
      >
        <nav
          aria-label="Recipe filters"
          data-tour="library"
          className="flex w-full gap-6 border-b border-stone-200 dark:border-stone-800"
        >
          {[
            { label: "All recipes", href: "/", active: !onlyFavorites },
            { label: "Favorites", href: "/?view=favorites", active: onlyFavorites },
          ].map((filter) => (
            <Link
              key={filter.label}
              href={filter.href}
              scroll={false}
              aria-current={filter.active ? "page" : undefined}
              className={`-mb-px border-b-2 px-0 pb-3 pt-1 font-sans text-sm font-medium transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-blue)] ${filter.active ? "border-stone-900 text-stone-900 dark:border-stone-100 dark:text-stone-100" : "border-transparent text-stone-500 hover:border-stone-300 hover:text-stone-900 dark:text-stone-400 dark:hover:border-stone-600 dark:hover:text-stone-100"}`}
            >
              {filter.label}
            </Link>
          ))}
        </nav>
        {!accountsEnabled && (
          // The desktop sidebar carries the same notice.
          <p className="-mt-2 font-sans text-xs leading-5 text-stone-500 dark:text-stone-400 md:hidden">
            {PRODUCT_COPY.storageNotice} {PRODUCT_COPY.storageNoticeDetail}
          </p>
        )}
        {loadError ? (
          <EmptyState
            variant="loadError"
            alert
            onAction={() => {
              setLoadError(false);
              setAttempt((value) => value + 1);
            }}
          />
        ) : recipes === null ? (
          <LibrarySkeleton />
        ) : (
          <CookbookList initialRecipes={recipes} onlyFavorites={onlyFavorites} />
        )}
      </section>
      {recipes?.length === 0 && !isLoading && <OnboardingTour />}
    </div>
  );
}

export function HomeLibrary() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-3xl px-6 pt-8">
          <LibrarySkeleton />
        </div>
      }
    >
      <HomeCollection />
    </Suspense>
  );
}
