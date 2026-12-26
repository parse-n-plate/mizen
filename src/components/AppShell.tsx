"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { RecipeProvider } from "@/context/RecipeContext";
import { APP_SEEN_KEY, markAppEntered, useAppAccess } from "@/hooks/useAppAccess";
import { accountsEnabled } from "@/lib/accounts";
import { Sidebar } from "@/components/Sidebar";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { MobileScreenTransition } from "@/components/MobileScreenTransition";
import { SearchCommandModal } from "@/components/SearchCommandModal";
import { SplashScreen } from "@/components/SplashScreen";
import { cn } from "@/lib/utils";
import { isPublicPage } from "@/lib/public-pages";
import SidebarMinimalistic from "@solar-icons/react/csr/it/SidebarMinimalistic";
import type { ReactNode } from "react";

type SidebarContextValue = {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return !!target.closest("input, textarea, select, [contenteditable='true']");
}

export function useSidebar(): SidebarContextValue {
  return useContext(SidebarContext) ?? { collapsed: false, setCollapsed: () => {} };
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (isPublicPage(pathname)) return children;

  return <SessionAppShell>{children}</SessionAppShell>;
}

function SessionAppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { inApp, loading } = useAppAccess();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const isHomePage = pathname === "/";
  const isDesignSystemPage =
    pathname === "/design-system" || pathname.startsWith("/design-system/");
  // The assistant approval page needs the session but not the app sidebar or splash.
  const isOAuthPage = pathname.startsWith("/oauth/");
  const isPublicStandalonePage = isDesignSystemPage || isOAuthPage;
  // Tall, document-scrolling landing pages must NOT be locked to viewport height. A fixed-height
  // (lg:h-screen) wrapper whose taller content overflows visibly relies on <html> scrolling that
  // overflow — but when a dialog opens, react-remove-scroll sets body{overflow:hidden}, which
  // clips that overflow, collapses the html scroll area, and snaps the page to the top. Letting
  // the wrapper grow with its content keeps body tall so the lock can't collapse the scroll.
  const isScrollingLanding = isHomePage || isDesignSystemPage;
  // Treat loading state as landing on homepage so the sidebar doesn't flash
  // before we know whether this visitor uses the app
  const isLanding = isPublicStandalonePage || (isHomePage && (loading || !inApp));
  const showMobileNav =
    inApp && ["/", "/cookbook", "/favorites", "/profile", "/search"].includes(pathname);
  // Pages that render their own inline expand button — suppress the shell-level gutter
  const hasInlineExpand = pathname.startsWith("/recipe");
  const showSplash = inApp && !isLanding;
  const isHomeRecipeView = pathname === "/" && inApp;

  useEffect(() => {
    try {
      if (inApp) {
        localStorage.setItem(APP_SEEN_KEY, "true");
        document.documentElement.removeAttribute("data-early-splash");
      } else if (!loading) {
        localStorage.removeItem(APP_SEEN_KEY);
        document.documentElement.removeAttribute("data-early-splash");
      }
    } catch {
      document.documentElement.removeAttribute("data-early-splash");
    }
  }, [inApp, loading]);

  // Without accounts, opening any app page (a recipe, search, settings) means this
  // browser now uses the app, so the homepage shows its recipes from then on.
  useEffect(() => {
    if (accountsEnabled || loading || inApp || isHomePage || isPublicStandalonePage) return;
    markAppEntered();
  }, [inApp, isHomePage, isPublicStandalonePage, loading]);

  useEffect(() => {
    if (!inApp || isLanding) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        // The palette focuses its search field while open, so the same shortcut must still close it.
        // Leave the shortcut alone in other fields so it does not interrupt typing.
        if (!searchOpen && isEditableTarget(event.target)) return;
        event.preventDefault();
        if (event.repeat) return;
        setSearchOpen((open) => !open);
      }
    };

    // Capture runs before the palette's Ctrl+K binding, which otherwise moves the selection.
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [inApp, isLanding, searchOpen]);

  return (
    <SidebarContext.Provider
      value={{ collapsed: sidebarCollapsed, setCollapsed: setSidebarCollapsed }}
    >
      <RecipeProvider>
        <SplashScreen enabled={showSplash} ready={!loading} />
        {isLanding ? (
          <div
            className={cn(
              "landing-scroll flex flex-col",
              isScrollingLanding ? "min-h-screen" : "min-h-screen lg:min-h-0 lg:h-screen"
            )}
          >
            {children}
          </div>
        ) : (
          <div className="flex h-dvh bg-[#FAFAF9] dark:bg-stone-950">
            <div className="flex h-full w-full max-w-[1100px] mx-auto gap-3 max-md:gap-0 max-md:pl-0 max-md:pr-0 pl-6 pr-6">
              <div className="hidden md:flex shrink-0">
                <Sidebar
                  collapsed={sidebarCollapsed}
                  onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
                  onOpenSearch={() => setSearchOpen(true)}
                />
                {/* Expand-sidebar gutter — animates in from 0 when sidebar collapses, never overlaps content */}
                <div
                  className={cn(
                    "shrink-0 pt-6 overflow-hidden transition-[width] ease-[cubic-bezier(0.165,0.84,0.44,1)] motion-reduce:transition-none motion-reduce:duration-0",
                    hasInlineExpand
                      ? "w-0 duration-0"
                      : sidebarCollapsed
                        ? "w-7 duration-[220ms]"
                        : "w-0 duration-[180ms]"
                  )}
                >
                  <button
                    onClick={() => setSidebarCollapsed(false)}
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-600 dark:hover:text-stone-300 transition-[opacity] ease-out motion-reduce:transition-none",
                      sidebarCollapsed
                        ? "opacity-100 duration-150 delay-100"
                        : "opacity-0 pointer-events-none duration-75"
                    )}
                    aria-label="Expand sidebar"
                    aria-expanded={!sidebarCollapsed}
                    aria-controls="primary-sidebar"
                    tabIndex={sidebarCollapsed ? 0 : -1}
                  >
                    <SidebarMinimalistic size={14} />
                  </button>
                </div>
              </div>
              <main
                className={cn(
                  "app-shell-scroll group/shell relative flex min-h-0 flex-1 flex-col min-w-0",
                  isHomeRecipeView ? "overflow-hidden" : "overflow-x-hidden overflow-y-auto"
                )}
                data-sidebar-collapsed={sidebarCollapsed}
              >
                <MobileScreenTransition>{children}</MobileScreenTransition>
              </main>
            </div>
            {showMobileNav && <MobileBottomNav searchHref="/search" />}
            <SearchCommandModal open={searchOpen} onOpenChange={setSearchOpen} />
          </div>
        )}
      </RecipeProvider>
    </SidebarContext.Provider>
  );
}
