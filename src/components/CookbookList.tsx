"use client";

import { EmptyState } from "@/components/EmptyState";

import { useState, useSyncExternalStore, type ComponentType } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useRecipe } from "@/context/RecipeContext";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import LinkSquare from "@solar-icons/react/csr/text-formatting/LinkSquare";
import TrashBinMinimalistic from "@solar-icons/react/csr/ui/TrashBinMinimalistic";
import MenuDots from "@solar-icons/react/csr/ui/MenuDots";
import Book from "@solar-icons/react/csr/school/Book";
import Gallery from "@solar-icons/react/csr/video/Gallery";
import LinkMinimalistic from "@solar-icons/react/csr/text-formatting/LinkMinimalistic";
import DocumentText from "@solar-icons/react/csr/notes/DocumentText";
import AddCircle from "@solar-icons/react/csr/ui/AddCircle";
import { FavoritesEmptyState } from "@/components/FavoritesEmptyState";
import { HeartButton } from "@/components/HeartButton";

import {
  deleteRecipeWithUndo,
  getHiddenRecipeIds,
  getServerHiddenRecipeIds,
  subscribeHiddenRecipes,
} from "@/lib/delete-recipe";
import type { SavedRecipe } from "@/lib/types";
import { setRecipeFavorite } from "@/lib/recipe-store";

type SourceKind = "image" | "url" | "text";

const SOURCE_KIND_ICON: Record<SourceKind, ComponentType<{ className?: string }>> = {
  image: Gallery,
  url: LinkMinimalistic,
  text: DocumentText,
};

const SOURCE_KIND_LABEL: Record<SourceKind, string> = {
  image: "Image recipe",
  url: "Web recipe",
  text: "Text recipe",
};

function getTimeGroup(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();

  // Start of today (midnight)
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // Day of week (0=Sun), shift so Mon=0
  const dayOfWeek = (startOfToday.getDay() + 6) % 7;
  const startOfThisWeek = new Date(startOfToday);
  startOfThisWeek.setDate(startOfToday.getDate() - dayOfWeek);
  const startOfLastWeek = new Date(startOfThisWeek);
  startOfLastWeek.setDate(startOfThisWeek.getDate() - 7);
  const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  if (date >= startOfThisWeek) return "This week";
  if (date >= startOfLastWeek) return "Last week";
  if (date >= startOfThisMonth) return "Earlier this month";

  // Named month + year for older
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function groupRecipes(recipes: SavedRecipe[]) {
  const groups: { label: string; items: SavedRecipe[] }[] = [];
  let currentLabel = "";

  for (const recipe of recipes) {
    const label = getTimeGroup(recipe.created_at);
    if (label !== currentLabel) {
      groups.push({ label, items: [recipe] });
      currentLabel = label;
    } else {
      groups[groups.length - 1].items.push(recipe);
    }
  }

  return groups;
}

function getSourceKind(item: SavedRecipe): SourceKind {
  if (item.source_url || item.recipe.sourceUrl) return "url";
  if (item.recipe.imageTranscription || item.recipe.imageUrl) return "image";
  return "text";
}

function RecipeSourceIcon({ domain, kind }: { domain: string | null; kind: SourceKind }) {
  const [faviconFailed, setFaviconFailed] = useState(false);

  if (domain && !faviconFailed) {
    return (
      <Image
        src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
        alt=""
        width={16}
        height={16}
        unoptimized
        onError={() => setFaviconFailed(true)}
        className="shrink-0 rounded-sm"
      />
    );
  }

  const Icon = SOURCE_KIND_ICON[kind];

  return (
    <span
      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-sm text-stone-400 dark:text-stone-500"
      title={SOURCE_KIND_LABEL[kind]}
      role="img"
      aria-label={SOURCE_KIND_LABEL[kind]}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
    </span>
  );
}

interface CookbookListProps {
  initialRecipes: SavedRecipe[];
  onlyFavorites?: boolean;
}

export function CookbookList({ initialRecipes, onlyFavorites = false }: CookbookListProps) {
  const [recipes, setRecipes] = useState(initialRecipes);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [updatingFavoriteId, setUpdatingFavoriteId] = useState<string | null>(null);
  const { setRecipe, setSavedMeta } = useRecipe();
  const router = useRouter();
  // Recipes waiting out their Undo window (or already deleted) stay in state so
  // Undo puts them back in the same place; they are only skipped when rendering.
  const hiddenIds = useSyncExternalStore(
    subscribeHiddenRecipes,
    getHiddenRecipeIds,
    getServerHiddenRecipeIds
  );
  const shownRecipes = hiddenIds.size ? recipes.filter((r) => !hiddenIds.has(r.id)) : recipes;
  const visibleRecipes = onlyFavorites
    ? shownRecipes.filter((recipe) => recipe.is_favorite)
    : shownRecipes;
  const groups = groupRecipes(visibleRecipes);

  const handleOpen = (item: SavedRecipe) => {
    setRecipe(item.recipe);
    setSavedMeta({ id: item.id, slug: item.slug, isFavorite: item.is_favorite });
    router.push("/recipe");
  };

  const handleDelete = (item: SavedRecipe) => {
    deleteRecipeWithUndo(item.id, item.recipe.title);
  };

  const handleFavorite = async (item: SavedRecipe) => {
    if (updatingFavoriteId) return;
    setUpdatingFavoriteId(item.id);
    try {
      const updated = await setRecipeFavorite(item.id, !item.is_favorite);
      setRecipes((previous) =>
        previous.map((recipe) =>
          recipe.id === updated.id ? { ...recipe, is_favorite: updated.is_favorite } : recipe
        )
      );
    } catch {
      toast.error("Updating favorites is temporarily unavailable. Please try again later.");
    } finally {
      setUpdatingFavoriteId(null);
    }
  };

  if (visibleRecipes.length === 0 && onlyFavorites) return <FavoritesEmptyState />;

  if (shownRecipes.length === 0) return <EmptyState variant="recipes" />;

  return (
    <div className="flex flex-col">
      {groups.map((group, groupIndex) => (
        <div key={group.label}>
          <h2
            className={`font-sans text-xs font-medium text-stone-400 dark:text-stone-500 px-0 ${groupIndex === 0 ? "pb-2" : "pt-6 pb-2"}`}
          >
            {group.label}
          </h2>
          {group.items.map((item) => {
            let domain: string | null = null;
            if (item.source_url) {
              try {
                domain = new URL(item.source_url).hostname.replace("www.", "");
              } catch {
                // Malformed URL — skip domain display
              }
            }

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => handleOpen(item)}
                onKeyDown={(e) => {
                  // Keys pressed on the nested heart and menu buttons bubble up here.
                  if (e.target !== e.currentTarget) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpen(item);
                  }
                }}
                className={`group -mx-3 flex items-center justify-between rounded-xl px-3 py-3.5 cursor-pointer outline-none hover:bg-stone-200/60 dark:hover:bg-stone-700/35 focus-visible:ring-2 focus-visible:ring-[var(--color-blue)] focus-visible:ring-offset-2 ${menuOpenId === item.id ? "bg-stone-200/60 dark:bg-stone-700/35" : ""}`}
              >
                <div className="min-w-0 flex-1 flex items-center gap-3">
                  <RecipeSourceIcon domain={domain} kind={getSourceKind(item)} />
                  <div className="min-w-0 flex flex-col items-start sm:flex-row sm:items-baseline">
                    <span className="max-w-full truncate font-serif text-base font-semibold leading-snug text-stone-900 dark:text-stone-50">
                      {item.recipe.title}
                    </span>
                    {domain && (
                      <span className="max-w-full truncate font-sans text-xs text-stone-400 dark:text-stone-500 sm:ml-2 sm:shrink-0 sm:text-[13px]">
                        {domain}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center ml-4">
                  <div
                    className={`mr-1 transition-opacity ${
                      item.is_favorite
                        ? "opacity-100"
                        : "opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 focus-within:opacity-100"
                    }`}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <HeartButton
                      isFavorite={item.is_favorite}
                      saving={updatingFavoriteId === item.id && !item.is_favorite}
                      unsaving={updatingFavoriteId === item.id && item.is_favorite}
                      onSave={() => void handleFavorite(item)}
                      onUnsave={() => void handleFavorite(item)}
                    />
                  </div>
                  <DropdownMenu onOpenChange={(open) => setMenuOpenId(open ? item.id : null)}>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        onClick={(e) => e.stopPropagation()}
                        className="relative after:absolute after:content-[''] after:-inset-y-1.5 after:-left-1 after:-right-1.5 flex h-8 w-8 items-center justify-center rounded-md text-stone-400 dark:text-stone-500 hover:bg-stone-300 dark:hover:bg-stone-600 hover:text-stone-700 dark:hover:text-stone-200 transition-none"
                        aria-label="More actions"
                        suppressHydrationWarning
                      >
                        <MenuDots className="h-4 w-4" weight="Bold" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      // Clicks bubble through the portal to the row, which would open the recipe.
                      onClick={(e) => e.stopPropagation()}
                      className="bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700"
                    >
                      <DropdownMenuItem
                        onSelect={() => handleOpen(item)}
                        className="text-stone-700 dark:text-stone-300 focus:bg-stone-100 dark:focus:bg-stone-800 focus:text-stone-900 dark:focus:text-stone-50"
                      >
                        Open recipe
                        <Book className="ml-auto h-4 w-4" />
                      </DropdownMenuItem>
                      {item.source_url && (
                        <DropdownMenuItem
                          onSelect={() => window.open(item.source_url!, "_blank", "noopener")}
                          className="text-stone-700 dark:text-stone-300 focus:bg-stone-100 dark:focus:bg-stone-800 focus:text-stone-900 dark:focus:text-stone-50"
                        >
                          Open original
                          <LinkSquare className="ml-auto h-4 w-4" />
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator className="bg-stone-200 dark:bg-stone-700" />
                      <DropdownMenuItem
                        onSelect={() => handleDelete(item)}
                        className="text-red-600 dark:text-red-400 focus:bg-red-50 dark:focus:bg-red-950 focus:text-red-700 dark:focus:text-red-300"
                      >
                        Delete
                        <TrashBinMinimalistic className="ml-auto h-4 w-4" />
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            );
          })}
        </div>
      ))}

      <Link
        href="/#search"
        className="-mx-3 flex items-center gap-3 rounded-xl px-3 py-3.5 text-stone-400 dark:text-stone-500 hover:bg-stone-200/60 dark:hover:bg-stone-700/35 hover:text-stone-600 dark:hover:text-stone-300 transition-none"
      >
        <AddCircle className="h-4 w-4" aria-hidden="true" />
        <span className="font-sans text-[13px]">Add Recipe</span>
      </Link>
    </div>
  );
}
