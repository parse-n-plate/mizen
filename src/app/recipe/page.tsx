"use client";

import { EmptyState } from "@/components/EmptyState";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useRecipe } from "@/context/RecipeContext";
import type { ParsedRecipe, SavedRecipe } from "@/lib/types";
import { useUser } from "@/hooks/useUser";
import { usePreference } from "@/hooks/usePreference";
import { useIngredientDiff } from "@/hooks/useIngredientDiff";
import { useTabScrollMemory } from "@/hooks/useTabScrollMemory";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useHorizontalTabSwipe } from "@/hooks/useHorizontalTabSwipe";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  annotateIngredientGroups,
  convertIngredientGroups,
  convertInstructionTemperatures,
  convertInstructionUnits,
  getPreferredServings,
} from "@/lib/recipe-preferences";
import { toast } from "sonner";
import { RecipeHeader } from "@/components/RecipeHeader";
import { RecipeDesktopTabsBar } from "@/components/RecipeDesktopTabsBar";
import { ServingsAdjuster } from "@/components/ServingsAdjuster";
import { legacyPrepRecipeIdentity, prepRecipeIdentity } from "@/lib/prep-notes";
import { PrepSection } from "@/components/PrepSection";
import { StepList } from "@/components/StepList";
import {
  MOBILE_NAV_CONTENT_BOTTOM_PAD,
  MOBILE_NAV_CONTROLS_TOP,
  MobileContentFade,
  MobileNavShell,
  type MobileNavItem,
} from "@/components/MobileBottomNav";
import { scaleIngredients, displayAmount, displayText } from "@/utils/ingredientScaler";
import { detectUnitSystem } from "@/utils/unitConverter";
import { getNumberFormat } from "@/lib/numberFormat";
import { recipeToCopyMarkdown } from "@/lib/recipe-copy";
import { feedbackFeaturesEnabled } from "@/lib/features";
import {
  getDefaultServings,
  getDietaryProfile,
  getRoundAmounts,
  getSubstitutions,
  getTemperatureUnit,
  getUnitSystem,
  getShowStepImages,
  setShowStepImages,
  setUnitSystem,
  subscribePreferences,
} from "@/lib/preferences";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { UnitSystemSelect } from "@/components/ui/unit-system-select";
import { HeartButton } from "@/components/HeartButton";
import { ReportRecipeDialog } from "@/components/ReportRecipeDialog";
import { EditRecipeDrawer } from "@/components/EditRecipeDrawer";
import AltArrowLeft from "@solar-icons/react/csr/arrows/AltArrowLeft";
import Ruler from "@solar-icons/react/csr/tools/Ruler";
import Eye from "@solar-icons/react/csr/security/Eye";
import EyeClosed from "@solar-icons/react/csr/security/EyeClosed";
import Gallery from "@solar-icons/react/csr/video/Gallery";
import {
  Copy,
  EllipsisVertical,
  MessageSquare,
  Pencil,
  Printer,
  Share2,
  Trash2,
} from "lucide-react";
import { ServingsIcon } from "@/components/ServingsIcon";

export default function RecipePage() {
  return (
    <Suspense fallback={<RecipePageLoading />}>
      <RecipePageContent />
    </Suspense>
  );
}

function RecipePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { recipe, setRecipe, savedMeta, setSavedMeta, removeFromHistory, updateRecipe } =
    useRecipe();
  const { user } = useUser();
  const linkedRecipeSlug = searchParams.get("slug");
  const loadedLinkedRecipeSlug = useRef<string | null>(null);
  const [linkedRecipeLoadFinished, setLinkedRecipeLoadFinished] = useState(!linkedRecipeSlug);
  const [saving, setSaving] = useState(false);
  const [unsaving, setUnsaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"prep" | "cook">("prep");
  const [tabTransition, setTabTransition] = useState<"forward" | "backward">("forward");
  const [checkedIngredients, setCheckedIngredients] = useState<Set<string>>(new Set());
  const [checkedEquipment, setCheckedEquipment] = useState<Set<string>>(new Set());
  useTabScrollMemory(activeTab);
  const isPhoneViewport = useIsMobile();
  const isMobileRecipeLayout = useMediaQuery("(max-width: 767px)");
  const [reportOpen, setReportOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [mobileServingsOpen, setMobileServingsOpen] = useState(false);
  const [mobileUnitsOpen, setMobileUnitsOpen] = useState(false);

  useEffect(() => {
    if (!linkedRecipeSlug) {
      setLinkedRecipeLoadFinished(true);
      return;
    }
    if (loadedLinkedRecipeSlug.current === linkedRecipeSlug) return;

    setLinkedRecipeLoadFinished(false);
    let cancelled = false;

    const loadRecipe = async () => {
      try {
        const response = await fetch(`/api/recipes?slug=${encodeURIComponent(linkedRecipeSlug)}`, {
          cache: "no-store",
        });
        const savedRecipe = (await response.json()) as SavedRecipe | null;
        if (!response.ok || !savedRecipe || cancelled) return;

        loadedLinkedRecipeSlug.current = linkedRecipeSlug;
        setRecipe(savedRecipe.recipe);
        setSavedMeta({
          id: savedRecipe.id,
          slug: savedRecipe.slug,
          isFavorite: savedRecipe.is_favorite,
        });
        router.replace("/recipe");
      } catch {
        // The existing empty-recipe state provides a recovery path.
      } finally {
        if (!cancelled) setLinkedRecipeLoadFinished(true);
      }
    };

    void loadRecipe();
    return () => {
      cancelled = true;
    };
  }, [linkedRecipeSlug, router, setRecipe, setSavedMeta]);
  const numberFormat = useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      return () => window.removeEventListener("storage", cb);
    },
    getNumberFormat,
    () => "fractions" as const
  );
  const showStepImages = useSyncExternalStore(subscribePreferences, getShowStepImages, () => true);

  const originalServings = useMemo(() => recipe?.servings, [recipe?.servings]);
  const [servings, setServings] = useState<number | undefined>(recipe?.servings);
  const canAdjustServings = !!(originalServings && originalServings > 0);
  const mobileServingsGap = "0.75rem";
  const mobileServingsOffset = `calc(${MOBILE_NAV_CONTROLS_TOP} + ${mobileServingsGap})`;
  const roundAmounts = usePreference(getRoundAmounts);
  const defaultServings = usePreference(getDefaultServings);
  const unitSystem = usePreference(getUnitSystem);
  const recipeUnitSystem = useMemo(
    () => (recipe ? detectUnitSystem(recipe.ingredients) : "imperial"),
    [recipe]
  );
  const isConverted = unitSystem !== "original";
  const unitOptions = useMemo(
    () => [
      {
        value: "original" as const,
        label: `Original (${recipeUnitSystem === "metric" ? "Metric" : "Imperial"})`,
        meta: "source",
      },
      { value: "metric" as const, label: "Metric", meta: "g / ml" },
      { value: "imperial" as const, label: "Imperial", meta: "oz / cup" },
    ],
    [recipeUnitSystem]
  );
  const temperatureUnit = usePreference(getTemperatureUnit);
  const dietaryProfile = usePreference(getDietaryProfile);
  const substitutions = usePreference(getSubstitutions);

  const selectTab = useCallback(
    (tab: "prep" | "cook") => {
      if (tab === activeTab) return;
      setTabTransition(tab === "cook" ? "forward" : "backward");
      setActiveTab(tab);
    },
    [activeTab]
  );

  const swipeHandlers = useHorizontalTabSwipe(activeTab, selectTab, isMobileRecipeLayout);
  const tabContentClass = `tab-content-animate${
    isMobileRecipeLayout ? ` tab-content-slide-${tabTransition}` : ""
  }`;

  const handleStepClick = useCallback(
    (stepNumber: number) => {
      selectTab("cook");
      requestAnimationFrame(() => {
        document.getElementById(`step-${stepNumber}`)?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
          block: "center",
        });
      });
    },
    [selectTab]
  );

  useEffect(() => {
    setServings(getPreferredServings(recipe?.servings, defaultServings));
  }, [defaultServings, recipe?.servings]);

  const preparedIngredients = useMemo(() => {
    if (!recipe) return [];

    return annotateIngredientGroups(recipe.ingredients, dietaryProfile, substitutions);
  }, [dietaryProfile, recipe, substitutions]);

  const scaledIngredients = useMemo(() => {
    if (!recipe) return [];

    const ingredients =
      originalServings && servings
        ? scaleIngredients(preparedIngredients, originalServings, servings, roundAmounts)
        : preparedIngredients;

    return convertIngredientGroups(ingredients, unitSystem);
  }, [originalServings, preparedIngredients, recipe, roundAmounts, servings, unitSystem]);

  const { diffMap, diffGeneration } = useIngredientDiff(
    scaledIngredients,
    unitSystem,
    numberFormat
  );
  const [showDiff, setShowDiff] = useState(false);
  const hasDiff = diffMap.size > 0;
  const prevDiffGenRef = useRef(diffGeneration);
  const [bannerMounted, setBannerMounted] = useState(false);
  const [bannerExiting, setBannerExiting] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  // Auto-show diff when unit conversion produces changes
  useEffect(() => {
    if (diffGeneration !== prevDiffGenRef.current && hasDiff) {
      setShowDiff(true);
      setBannerDismissed(false); // re-show banner on new conversion
      prevDiffGenRef.current = diffGeneration;
    }
  }, [diffGeneration, hasDiff]);

  const showBanner = hasDiff && !bannerDismissed;

  // Banner enter/exit lifecycle
  useEffect(() => {
    if (showBanner) {
      setBannerExiting(false);
      setBannerMounted(true);
    } else if (bannerMounted) {
      setBannerExiting(true);
      const timer = setTimeout(() => {
        setBannerMounted(false);
        setBannerExiting(false);
      }, 200); // matches exit animation duration
      return () => clearTimeout(timer);
    }
  }, [showBanner]); // eslint-disable-line react-hooks/exhaustive-deps

  function dismissBanner() {
    setBannerDismissed(true);
  }

  const displayedInstructions = useMemo(() => {
    if (!recipe) return [];
    const temperatureConverted = convertInstructionTemperatures(
      recipe.instructions,
      temperatureUnit
    );
    return convertInstructionUnits(temperatureConverted, unitSystem);
  }, [recipe, temperatureUnit, unitSystem]);
  const hasStepImages = useMemo(
    () =>
      displayedInstructions.some((step) => (step.imageUrls?.length ?? 0) > 0 || !!step.imageUrl),
    [displayedInstructions]
  );

  const shareUrl = savedMeta
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/r/${savedMeta.slug}`
    : "";

  const handleSave = async () => {
    if (!recipe || !user || saving) return;
    setSaving(true);
    try {
      let currentMeta = savedMeta;
      if (!currentMeta) {
        const response = await fetch("/api/recipes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ recipe }),
        });
        if (!response.ok) throw new Error("Failed to save recipe");
        const saved = await response.json();
        if (!saved?.id || !saved?.slug) throw new Error("Invalid saved recipe");
        currentMeta = { id: saved.id, slug: saved.slug, isFavorite: !!saved.is_favorite };
        setSavedMeta(currentMeta);
      }
      const res = await fetch(`/api/recipes/${currentMeta.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFavorite: true }),
      });
      if (!res.ok) throw new Error("Failed to favorite recipe");
      const saved = await res.json();
      if (!saved?.id || !saved?.slug) throw new Error("Invalid favorite response");
      setSavedMeta({ id: saved.id, slug: saved.slug, isFavorite: true });
      toast.success("Added to favorites");
    } catch {
      toast.error("Favoriting recipes is temporarily unavailable. Please try again later.");
    } finally {
      setSaving(false);
    }
  };

  const handleUnsave = async () => {
    if (!savedMeta || unsaving) return;
    setUnsaving(true);
    try {
      const res = await fetch(`/api/recipes/${savedMeta.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFavorite: false }),
      });
      if (!res.ok) throw new Error("Failed to remove favorite");
      setSavedMeta({ ...savedMeta, isFavorite: false });
      toast.success("Removed from favorites");
    } catch {
      toast.error("Updating favorites is temporarily unavailable. Please try again later.");
    } finally {
      setUnsaving(false);
    }
  };

  const handleCopyRecipe = async () => {
    if (!recipe) return;
    const copyText = recipeToCopyMarkdown({
      recipe: { ...recipe, servings },
      ingredients: scaledIngredients.map((group) => ({
        ...group,
        ingredients: group.ingredients.map((ingredient) => ({
          ...ingredient,
          amount: ingredient.amount ? displayAmount(ingredient.amount, numberFormat) : "",
        })),
      })),
      instructions: displayedInstructions.map((step) => ({
        ...step,
        detail: displayText(step.detail, numberFormat),
      })),
    });

    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success("Recipe copied");
    } catch {
      toast.error("Failed to copy recipe");
    }
  };

  const handleShare = async () => {
    if (!recipe) return;
    const url = shareUrl || recipe.sourceUrl || "";
    const shareData = {
      title: recipe.title,
      ...(recipe.summary && { text: recipe.summary }),
      ...(url && { url }),
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        const text = url || recipe.title;
        await navigator.clipboard.writeText(text);
        toast.success("Link copied to clipboard");
      }
    } catch (err) {
      // User cancelled the share sheet — not an error
      if (err instanceof DOMException && err.name === "AbortError") return;
      toast.error("Failed to share");
    }
  };

  const handleToggleMobileServings = () => {
    if (!canAdjustServings) return;
    setMobileServingsOpen((open) => !open);
  };

  const handleDelete = (e: Event) => {
    e.preventDefault();
    setTimeout(async () => {
      if (!window.confirm("Delete this recipe? This can't be undone.")) return;
      try {
        if (savedMeta) {
          const res = await fetch(`/api/recipes/${savedMeta.id}`, { method: "DELETE" });
          if (!res.ok) {
            toast.error("Failed to delete recipe");
            return;
          }
        }
        removeFromHistory();
        toast.success("Recipe deleted");
        router.push("/");
      } catch {
        toast.error("Failed to delete recipe");
      }
    });
  };

  const handleEditSave = async (
    updated: ParsedRecipe
  ): Promise<{ ok: boolean; error?: string }> => {
    if (savedMeta) {
      try {
        const res = await fetch(`/api/recipes/${savedMeta.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ recipe: updated }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          return { ok: false, error: data.error || "Failed to save changes. Please try again." };
        }
      } catch {
        return { ok: false, error: "Failed to save changes. Please try again." };
      }
    }
    updateRecipe(updated);
    toast.success("Recipe updated");
    return { ok: true };
  };

  if (!recipe) {
    return (
      <div className="flex min-h-[calc(100dvh-3.5rem)] items-center justify-center px-6">
        {linkedRecipeSlug && !linkedRecipeLoadFinished ? (
          <p role="status" className="text-sm text-stone-500">
            Loading recipe…
          </p>
        ) : (
          <EmptyState variant="recipe" />
        )}
      </div>
    );
  }

  const openMobileUnits = () => {
    setMobileServingsOpen(false);
    setMobileUnitsOpen(true);
  };

  const handleMobileUnitChange = (next: "original" | "metric" | "imperial") => {
    setUnitSystem(next);
    setMobileUnitsOpen(false);
  };

  const recipeMobileNavItems: MobileNavItem[] = [
    {
      id: "prep",
      type: "button",
      label: "Prep",
      active: activeTab === "prep",
      pressed: activeTab === "prep",
      onClick: () => selectTab("prep"),
      icon: (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/assets/icon-prep.png" alt="" className="h-6 w-6" aria-hidden="true" />
      ),
    },
    {
      id: "cook",
      type: "button",
      label: "Cook",
      active: activeTab === "cook",
      pressed: activeTab === "cook",
      onClick: () => selectTab("cook"),
      icon: (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/assets/icon-cook.svg" alt="" className="h-6 w-6" aria-hidden="true" />
      ),
    },
  ];

  return (
    <div className="min-h-[calc(100dvh-3.5rem)] flex flex-col pb-6">
      {/* Header section with cream background */}
      <div className="pt-4 md:pt-6 pb-0">
        <div className="max-w-[800px] duration-[220ms] group-data-[sidebar-collapsed=true]/shell:max-w-[1040px] group-data-[sidebar-collapsed=true]/shell:duration-[180ms] transition-[max-width] ease-[cubic-bezier(0.165,0.84,0.44,1)] motion-reduce:transition-none px-6 md:px-3 w-full pb-5 md:pb-8">
          {/* Mobile back button */}
          <div className="md:hidden flex items-center gap-2 mb-3.5 -ml-1 min-w-0">
            <Link
              href="/"
              aria-label="Back to Home"
              className="shrink-0 inline-flex h-11 w-11 -my-1 -ml-3.5 items-center justify-center text-[var(--color-text-muted)] active:text-[var(--color-text-body)]"
            >
              <AltArrowLeft className="size-4" />
            </Link>
            <div className="ml-auto flex items-center gap-1">
              {isPhoneViewport ? (
                <button
                  type="button"
                  aria-label={isConverted ? "Change unit display" : `Convert units`}
                  aria-expanded={mobileUnitsOpen}
                  aria-pressed={isConverted}
                  onClick={openMobileUnits}
                  className={`press-scale relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-100 after:absolute after:-inset-y-1 after:-inset-x-0.5 after:content-[''] ${
                    isConverted || mobileUnitsOpen
                      ? "bg-[var(--color-blue-light)] text-[var(--color-blue)]"
                      : "text-stone-400 hover:bg-stone-100 hover:text-stone-600 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-300"
                  }`}
                >
                  <Ruler size={18} weight={isConverted ? "Bold" : undefined} aria-hidden="true" />
                </button>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label={isConverted ? "Change unit display" : `Convert units`}
                      aria-pressed={isConverted}
                      onClick={() => setMobileServingsOpen(false)}
                      className={`press-scale relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-100 after:absolute after:-inset-y-1 after:-inset-x-0.5 after:content-[''] ${
                        isConverted
                          ? "bg-[var(--color-blue-light)] text-[var(--color-blue)]"
                          : "text-stone-400 hover:bg-stone-100 hover:text-stone-600 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-300"
                      }`}
                    >
                      <Ruler
                        size={18}
                        weight={isConverted ? "Bold" : undefined}
                        aria-hidden="true"
                      />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-[244px] rounded-lg border-stone-200 bg-white p-1.5 shadow-[0_10px_24px_rgba(44,42,37,0.12)] dark:border-stone-700 dark:bg-stone-900"
                  >
                    <DropdownMenuRadioGroup
                      value={unitSystem}
                      onValueChange={(value) =>
                        setUnitSystem(value as "original" | "metric" | "imperial")
                      }
                    >
                      {unitOptions.map((option, index) => (
                        <DropdownMenuRadioItem
                          key={option.value}
                          value={option.value}
                          className={`text-stone-700 dark:text-stone-300 ${
                            index === 0 ? "h-[38px]" : "h-9"
                          }`}
                        >
                          <span className="min-w-0 flex-1 truncate">{option.label}</span>
                          <span className="shrink-0 text-xs font-normal text-stone-500 dark:text-stone-400">
                            {option.meta}
                          </span>
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              {canAdjustServings && (
                <button
                  type="button"
                  onClick={handleToggleMobileServings}
                  aria-label="Adjust servings"
                  aria-expanded={mobileServingsOpen}
                  className={`press-scale relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-100 after:absolute after:-inset-y-1 after:-inset-x-0.5 after:content-[''] ${
                    mobileServingsOpen
                      ? "bg-[var(--color-blue-light)] text-[var(--color-blue)]"
                      : "text-stone-400 hover:bg-stone-100 hover:text-stone-600 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-300"
                  }`}
                >
                  <ServingsIcon className="h-[18px] w-[18px]" />
                </button>
              )}
              {user && (
                <HeartButton
                  isFavorite={!!savedMeta?.isFavorite}
                  saving={saving}
                  unsaving={unsaving}
                  onSave={handleSave}
                  onUnsave={handleUnsave}
                />
              )}
            </div>
          </div>

          <div className="flex items-start gap-6">
            <div className="flex-1 min-w-0">
              <RecipeHeader
                recipe={recipe}
                servings={servings}
                originalServings={originalServings}
                onServingsChange={setServings}
                isServingsOpen={mobileServingsOpen}
                onServingsOpenChange={setMobileServingsOpen}
                showSwitcher
              />
            </div>

            {/* Save heart button */}
            {user && (
              <div className="hidden md:block">
                <HeartButton
                  isFavorite={!!savedMeta?.isFavorite}
                  saving={saving}
                  unsaving={unsaving}
                  onSave={handleSave}
                  onUnsave={handleUnsave}
                  iconAlign="end"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Print-only: linear layout with ingredients + instructions */}
      <div className="hidden print:block px-6">
        <div className="max-w-3xl mx-auto w-full">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-stone-400 mb-3">
            Ingredients
          </h3>
          {scaledIngredients.map((group) => (
            <div key={group.groupName} className="mb-4">
              <h4 className="font-sans text-sm font-semibold capitalize mb-1">{group.groupName}</h4>
              <ul className="list-disc pl-5 space-y-0.5">
                {group.ingredients.map((ing, i) => (
                  <li key={i} className="text-sm">
                    {ing.ingredient}
                    {(ing.amount || ing.units) && (
                      <span className="text-stone-500 ml-1">
                        — {`${displayAmount(ing.amount, numberFormat)} ${ing.units || ""}`.trim()}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-stone-400 mb-3 mt-6">
            Instructions
          </h3>
          <ol className="list-decimal pl-5 space-y-3">
            {displayedInstructions.map((step, i) => (
              <li key={i} className="text-sm leading-relaxed">
                <strong>{step.title}</strong>
                <br />
                {displayText(step.detail, numberFormat)}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Tabs + content */}
      <div className="flex-1 flex flex-col md:pb-6 print:hidden">
        <div className="max-w-[800px] duration-[220ms] group-data-[sidebar-collapsed=true]/shell:max-w-[1040px] group-data-[sidebar-collapsed=true]/shell:duration-[180ms] transition-[max-width] ease-[cubic-bezier(0.165,0.84,0.44,1)] motion-reduce:transition-none px-6 md:px-3 w-full flex-1 flex flex-col">
          <RecipeDesktopTabsBar
            recipe={recipe}
            activeTab={activeTab}
            onTabChange={selectTab}
            isConverted={isConverted}
            recipeUnitSystem={recipeUnitSystem}
            unitSystem={unitSystem}
            onUnitSystemChange={setUnitSystem}
            copied={copied}
            onCopyRecipe={handleCopyRecipe}
            onShare={handleShare}
            onDelete={handleDelete}
            onEdit={() => setEditOpen(true)}
            showReport={feedbackFeaturesEnabled && !!user}
            onReport={() => setReportOpen(true)}
            hasStepImages={hasStepImages}
            showStepImages={showStepImages}
            onShowStepImagesChange={setShowStepImages}
          />

          {/* Content card */}
          <div
            className={`md:bg-white md:dark:bg-stone-900 md:rounded-b-lg ${activeTab === "prep" ? "md:rounded-tr-lg" : "md:rounded-t-lg"} md:border md:border-stone-200 md:dark:border-stone-700 flex-1`}
            {...swipeHandlers}
          >
            <div className={`md:px-6 md:pt-5 ${MOBILE_NAV_CONTENT_BOTTOM_PAD} md:pb-6`}>
              {/* Unit conversion banner */}
              {bannerMounted && activeTab === "prep" && (
                <div
                  className={`unit-banner-wrapper ${bannerExiting ? "unit-banner-collapse" : "unit-banner-expand"}`}
                  aria-live="polite"
                >
                  <div className="overflow-hidden">
                    <div
                      className={`flex items-center gap-2 px-3.5 py-2.5 mb-4 rounded-lg bg-[var(--color-blue-light)] border border-[var(--color-blue)]/15 ${bannerExiting ? "unit-banner-exit" : "unit-banner-enter"}`}
                    >
                      <svg
                        className="h-3.5 w-3.5 text-[var(--color-blue)] flex-shrink-0"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4" />
                        <path d="M12 8h.01" />
                      </svg>
                      <span className="font-sans text-[13px] text-[var(--color-blue)]">
                        Units converted to {unitSystem === "metric" ? "metric" : "imperial"}.
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowDiff((v) => !v)}
                        className="relative ml-auto inline-flex items-center gap-1 font-sans text-xs font-medium text-[var(--color-blue)] hover:opacity-80 transition-opacity cursor-pointer after:absolute after:-inset-y-3 after:-inset-x-1 after:content-['']"
                      >
                        {showDiff ? (
                          <EyeClosed size={14} aria-hidden="true" />
                        ) : (
                          <Eye size={14} aria-hidden="true" />
                        )}
                        {showDiff ? "Hide changes" : "Show changes"}
                      </button>
                      <button
                        type="button"
                        onClick={dismissBanner}
                        aria-label="Dismiss"
                        className="relative text-[var(--color-blue)] hover:opacity-80 transition-opacity cursor-pointer p-0.5 after:absolute after:-inset-y-3 after:-left-1 after:-right-3 after:content-['']"
                      >
                        <svg
                          className="h-3.5 w-3.5"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "prep" ? (
                <div key="prep" className={tabContentClass}>
                  <PrepSection
                    prepNotes={recipe?.prepNotes}
                    recipeIdentity={recipe ? prepRecipeIdentity(recipe) : undefined}
                    legacyRecipeIdentity={recipe ? legacyPrepRecipeIdentity(recipe) : undefined}
                    ingredients={scaledIngredients}
                    steps={displayedInstructions}
                    equipment={recipe?.equipment}
                    diffMap={showDiff ? diffMap : undefined}
                    diffGeneration={diffGeneration}
                    onStepClick={handleStepClick}
                    checkedIngredients={checkedIngredients}
                    onCheckedIngredientsChange={setCheckedIngredients}
                    checkedEquipment={checkedEquipment}
                    onCheckedEquipmentChange={setCheckedEquipment}
                  />
                </div>
              ) : (
                <div key="cook" className={tabContentClass}>
                  <StepList steps={displayedInstructions} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {canAdjustServings && (
        <div
          className="md:hidden print:hidden pointer-events-none fixed inset-x-0 z-30 px-6"
          style={{ bottom: mobileServingsOffset }}
        >
          <div className="pointer-events-auto mx-auto w-full max-w-[20.5rem]">
            <ServingsAdjuster
              servings={servings!}
              originalServings={originalServings!}
              onServingsChange={setServings}
              isOpen={mobileServingsOpen}
              panelClassName="mt-0 border-[var(--color-border-light)]/90 bg-[var(--color-surface)] shadow-[0_18px_40px_rgba(0,0,0,0.16)]"
            />
          </div>
        </div>
      )}

      <Drawer open={mobileUnitsOpen} onOpenChange={setMobileUnitsOpen}>
        <DrawerContent
          aria-describedby="mobile-unit-display-description"
          className="md:hidden px-4 pb-[calc(env(safe-area-inset-bottom)+1.375rem)] pt-0 dark:bg-stone-950"
        >
          <div className="mx-auto flex w-full max-w-[22rem] flex-col gap-4">
            <div className="flex flex-col gap-1">
              <DrawerTitle className="font-sans text-base font-semibold text-stone-900 dark:text-stone-100">
                Unit display
              </DrawerTitle>
              <DrawerDescription
                id="mobile-unit-display-description"
                className="font-sans text-[13px] leading-5 text-stone-500 dark:text-stone-400"
              >
                Choose how ingredient amounts display in this recipe.
              </DrawerDescription>
            </div>
            <UnitSystemSelect
              value={unitSystem}
              options={unitOptions}
              density="mobile"
              onValueChange={handleMobileUnitChange}
            />
          </div>
        </DrawerContent>
      </Drawer>

      <MobileContentFade />

      <MobileNavShell
        items={recipeMobileNavItems}
        showLabels
        actionSlot={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="More recipe actions"
                className="press-scale inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--color-border-light)]/80 bg-[var(--color-surface)] text-[var(--color-text-heading)] shadow-[0_12px_30px_rgba(0,0,0,0.08)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-blue)] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
              >
                <EllipsisVertical className="h-5 w-5" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              side="top"
              className="bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700"
            >
              <DropdownMenuItem
                onSelect={() => setEditOpen(true)}
                className="text-stone-700 dark:text-stone-300 focus:bg-stone-100 dark:focus:bg-stone-800 focus:text-stone-900 dark:focus:text-stone-50"
              >
                Edit
                <Pencil className="ml-auto h-4 w-4" />
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={handleCopyRecipe}
                aria-label="Copy recipe formatted for an AI chat"
                className="text-stone-700 dark:text-stone-300 focus:bg-stone-100 dark:focus:bg-stone-800 focus:text-stone-900 dark:focus:text-stone-50"
              >
                Copy recipe
                <Copy className="ml-auto h-4 w-4" />
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={handleShare}
                className="text-stone-700 dark:text-stone-300 focus:bg-stone-100 dark:focus:bg-stone-800 focus:text-stone-900 dark:focus:text-stone-50"
              >
                Share
                <Share2 className="ml-auto h-4 w-4" />
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => window.print()}
                className="text-stone-700 dark:text-stone-300 focus:bg-stone-100 dark:focus:bg-stone-800 focus:text-stone-900 dark:focus:text-stone-50"
              >
                Print
                <Printer className="ml-auto h-4 w-4" />
              </DropdownMenuItem>
              {feedbackFeaturesEnabled && user && (
                <DropdownMenuItem
                  onSelect={() => setReportOpen(true)}
                  className="text-stone-700 dark:text-stone-300 focus:bg-stone-100 dark:focus:bg-stone-800 focus:text-stone-900 dark:focus:text-stone-50"
                >
                  Feedback
                  <MessageSquare className="ml-auto h-4 w-4" />
                </DropdownMenuItem>
              )}
              {hasStepImages && (
                <DropdownMenuItem
                  onSelect={() => setShowStepImages(!showStepImages)}
                  className="text-stone-700 dark:text-stone-300 focus:bg-stone-100 dark:focus:bg-stone-800 focus:text-stone-900 dark:focus:text-stone-50"
                >
                  {showStepImages ? "Hide photos" : "Show photos"}
                  <Gallery className="ml-auto h-4 w-4" />
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator className="bg-stone-200 dark:bg-stone-700" />
              <DropdownMenuItem
                onSelect={handleDelete}
                className="text-stone-700 dark:text-stone-300 focus:bg-stone-100 dark:focus:bg-stone-800 focus:text-red-600 dark:focus:text-red-400"
              >
                Delete
                <Trash2 className="ml-auto h-4 w-4 text-red-500 dark:text-red-400" />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />

      <EditRecipeDrawer
        open={editOpen}
        onOpenChange={setEditOpen}
        recipe={recipe}
        onSave={handleEditSave}
      />

      {/* Report recipe dialog */}
      {feedbackFeaturesEnabled && (
        <ReportRecipeDialog
          open={reportOpen}
          onOpenChange={setReportOpen}
          recipe={recipe}
          userEmail={user?.email || ""}
          activeTab={activeTab}
          unitSystem={unitSystem}
        />
      )}
    </div>
  );
}

function RecipePageLoading() {
  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col items-center justify-center px-6">
      <p className="font-sans text-stone-500 dark:text-stone-400">Loading recipe…</p>
    </div>
  );
}
