"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import type { ParsedRecipe, SavedRecipe } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { accountsEnabled } from "@/lib/accounts";
import { writeStored } from "@/lib/browser-storage";
import {
  getHiddenRecipeIds,
  getServerHiddenRecipeIds,
  subscribeHiddenRecipes,
} from "@/lib/delete-recipe";
import { markAppEntered } from "@/hooks/useAppAccess";
import { listSavedRecipes, RECIPES_CHANGED_EVENT, saveRecipe } from "@/lib/recipe-store";

interface SavedMeta {
  id: string;
  slug: string;
  isFavorite: boolean;
}

export interface HistoryEntry {
  recipe: ParsedRecipe;
  parsedAt: string;
  savedMeta?: SavedMeta | null;
}

interface RecipeContextType {
  recipe: ParsedRecipe | null;
  /** Pass `meta` when opening a saved recipe, so it stays tied to that saved copy. */
  setRecipe: (recipe: ParsedRecipe | null, meta?: SavedMeta | null) => void;
  savedMeta: SavedMeta | null;
  setSavedMeta: (meta: SavedMeta | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
  history: HistoryEntry[];
  hasHydrated: boolean;
  removeFromHistory: () => void;
  updateRecipe: (updated: ParsedRecipe) => void;
}

const RecipeContext = createContext<RecipeContextType | undefined>(undefined);

const STORAGE_KEY = "baby-mizen-recipe";
const META_STORAGE_KEY = "baby-mizen-recipe-meta";
const HISTORY_KEY = "baby-mizen-history";
const MAX_HISTORY = 10;

function recipeIdentityKey(recipe: ParsedRecipe): string {
  const sourceUrl = recipe.sourceUrl?.trim();
  if (sourceUrl) return `url:${sourceUrl}`;
  return `title:${recipe.title.trim().toLowerCase()}`;
}

function toMeta(saved: SavedRecipe): SavedMeta {
  return { id: saved.id, slug: saved.slug, isFavorite: saved.is_favorite };
}

function storeJson(key: string, value: unknown) {
  writeStored(key, value ? JSON.stringify(value) : null);
}

export function RecipeProvider({ children }: { children: ReactNode }) {
  const [recipe, setRecipeState] = useState<ParsedRecipe | null>(null);
  const [savedMeta, setSavedMetaState] = useState<SavedMeta | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Hydrate from localStorage after mount to avoid SSR/client mismatch
  /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from localStorage */
  useEffect(() => {
    try {
      const storedRecipe = localStorage.getItem(STORAGE_KEY);
      if (storedRecipe) setRecipeState(JSON.parse(storedRecipe));
    } catch {
      /* ignore */
    }
    try {
      const storedMeta = localStorage.getItem(META_STORAGE_KEY);
      if (storedMeta) setSavedMetaState(JSON.parse(storedMeta));
    } catch {
      /* ignore */
    }
    try {
      const storedHistory = localStorage.getItem(HISTORY_KEY);
      if (storedHistory) setHistory(JSON.parse(storedHistory));
    } catch {
      /* ignore */
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  const [hasHydrated] = useState(true);

  // Reconcile local history with server-side recipe metadata. Runs on mount
  // and whenever auth state changes, so favorites stay in sync across devices.
  useEffect(() => {
    let cancelled = false;

    const reconcile = async () => {
      try {
        let saved: SavedRecipe[];
        try {
          saved = await listSavedRecipes();
        } catch {
          if (cancelled) return;
          // Not signed in or server error — clear all saved markers locally.
          setHistory((prev) => {
            if (!prev.some((h) => h.savedMeta)) return prev;
            const cleared = prev.map((h) => ({ ...h, savedMeta: null }));
            try {
              localStorage.setItem(HISTORY_KEY, JSON.stringify(cleared));
            } catch {
              /* ignore */
            }
            return cleared;
          });
          setSavedMetaState((prev) => {
            if (!prev) return prev;
            try {
              localStorage.removeItem(META_STORAGE_KEY);
            } catch {
              /* ignore */
            }
            return null;
          });
          return;
        }
        if (cancelled || !Array.isArray(saved)) return;

        const byId = new Map<string, SavedRecipe>();
        const byKey = new Map<string, SavedRecipe>();
        for (const s of saved) {
          byId.set(s.id, s);
          const sourceUrl = s.source_url || s.recipe?.sourceUrl;
          if (sourceUrl) {
            byKey.set(`url:${sourceUrl.trim()}`, s);
          } else if (s.recipe?.title) {
            byKey.set(`title:${s.recipe.title.trim().toLowerCase()}`, s);
          }
        }
        // A link identifies a recipe for good. A title doesn't: it can be edited, or
        // shared by two recipes, so the saved ID comes first when there is no link.
        const matchFor = (r: ParsedRecipe, current?: SavedMeta | null): SavedMeta | null => {
          const byCurrentId = current && !r.sourceUrl?.trim() ? byId.get(current.id) : undefined;
          const hit = byCurrentId ?? byKey.get(recipeIdentityKey(r));
          return hit ? toMeta(hit) : null;
        };

        setHistory((prev) => {
          let changed = false;
          const next = prev.flatMap((h) => {
            const meta = matchFor(h.recipe, h.savedMeta);
            // It was saved and no longer is, so it was deleted. Keeping it here would
            // save it again the next time it was opened.
            if (!accountsEnabled && h.savedMeta && !meta) {
              changed = true;
              return [];
            }
            const same =
              (meta?.id ?? null) === (h.savedMeta?.id ?? null) &&
              (meta?.isFavorite ?? false) === (h.savedMeta?.isFavorite ?? false);
            if (same) return h;
            changed = true;
            return { ...h, savedMeta: meta };
          });
          if (!changed) return prev;
          try {
            localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
          } catch {
            /* ignore */
          }
          return next;
        });

        setRecipeState((current) => {
          if (!current) return current;
          setSavedMetaState((prev) => {
            const meta = matchFor(current, prev);
            const same =
              (meta?.id ?? null) === (prev?.id ?? null) &&
              (meta?.isFavorite ?? false) === (prev?.isFavorite ?? false);
            if (same) return prev;
            try {
              if (meta) {
                localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
              } else {
                localStorage.removeItem(META_STORAGE_KEY);
              }
            } catch {
              /* ignore */
            }
            return meta;
          });
          return current;
        });
      } catch {
        // Network/transient — leave local state untouched.
      }
    };

    reconcile();

    if (!accountsEnabled) {
      // Keep favorites and deletions in sync across tabs and pages in this browser.
      window.addEventListener(RECIPES_CHANGED_EVENT, reconcile);
      window.addEventListener("storage", reconcile);
      return () => {
        cancelled = true;
        window.removeEventListener(RECIPES_CHANGED_EVENT, reconcile);
        window.removeEventListener("storage", reconcile);
      };
    }

    const supabase = createClient();
    if (!supabase)
      return () => {
        cancelled = true;
      };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "INITIAL_SESSION") {
        reconcile();
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  // The recipe on screen right now, for saves that finish after another one was opened.
  const latestRecipe = useRef<ParsedRecipe | null>(null);

  const storeHistory = (next: HistoryEntry[]) => {
    setHistory(next);
    storeJson(HISTORY_KEY, next);
  };

  const setRecipe = (newRecipe: ParsedRecipe | null, meta?: SavedMeta | null) => {
    latestRecipe.current = newRecipe;
    setRecipeState(newRecipe);
    if (!newRecipe) {
      setSavedMetaState(null);
      storeJson(STORAGE_KEY, null);
      storeJson(META_STORAGE_KEY, null);
      return;
    }

    const newRecipeKey = recipeIdentityKey(newRecipe);
    const isNewRecipe = (entry: HistoryEntry) =>
      recipeIdentityKey(entry.recipe) === newRecipeKey ||
      (!!meta && entry.savedMeta?.id === meta.id);
    // Restore persisted metadata when this recipe is already in history.
    const restoredMeta = meta ?? history.find(isNewRecipe)?.savedMeta ?? null;
    setSavedMetaState(restoredMeta);
    storeJson(STORAGE_KEY, newRecipe);
    storeJson(META_STORAGE_KEY, restoredMeta);

    // Add to parse history, newest first.
    const entry: HistoryEntry = {
      recipe: newRecipe,
      parsedAt: new Date().toISOString(),
      savedMeta: restoredMeta,
    };
    storeHistory([entry, ...history.filter((other) => !isNewRecipe(other))].slice(0, MAX_HISTORY));

    // Parsed recipes belong in a user's cookbook immediately. The heart only
    // controls whether this already-persisted recipe is a favorite.
    if (!accountsEnabled) markAppEntered();
    if (restoredMeta) return;
    void saveRecipe(newRecipe)
      .then((saved) => {
        if (!saved?.id || !saved?.slug) return;
        const savedAs = toMeta(saved);
        setHistory((prev) => {
          const next = prev.map((other) =>
            recipeIdentityKey(other.recipe) === newRecipeKey
              ? { ...other, savedMeta: savedAs }
              : other
          );
          storeJson(HISTORY_KEY, next);
          return next;
        });
        if (latestRecipe.current !== newRecipe) return;
        setSavedMetaState(savedAs);
        storeJson(META_STORAGE_KEY, savedAs);
      })
      .catch(() => {
        // With accounts, signed-out visitors land here too, and keep the recent recipe.
        if (!accountsEnabled) toast.error("Couldn’t save this recipe in your browser");
      });
  };

  // Updates the current recipe in place (e.g. after editing). Unlike setRecipe,
  // this never touches savedMeta — the underlying saved DB row (if any) is the
  // same row, just with new content — and it updates the matching history
  // entry rather than treating this as a new recipe.
  const updateRecipe = (updated: ParsedRecipe) => {
    const previousKey = recipe ? recipeIdentityKey(recipe) : null;
    latestRecipe.current = updated;
    setRecipeState(updated);
    storeJson(STORAGE_KEY, updated);
    storeHistory(
      history.map((h) =>
        recipeIdentityKey(h.recipe) === previousKey ? { ...h, recipe: updated } : h
      )
    );
  };

  const removeFromHistory = () => {
    if (!recipe) return;
    const currentRecipeKey = recipeIdentityKey(recipe);
    storeHistory(history.filter((h) => recipeIdentityKey(h.recipe) !== currentRecipeKey));
    setRecipe(null);
  };

  const setSavedMeta = (meta: SavedMeta | null) => {
    setSavedMetaState(meta);
    storeJson(META_STORAGE_KEY, meta);
    // Sync saved status into the matching history entry so the recipe
    // switcher dropdown can indicate which recent recipes are saved.
    if (!recipe) return;
    const currentRecipeKey = recipeIdentityKey(recipe);
    storeHistory(
      history.map((h) =>
        recipeIdentityKey(h.recipe) === currentRecipeKey ? { ...h, savedMeta: meta } : h
      )
    );
  };

  // A deleted recipe waits out its Undo window before it is really gone.
  const hiddenIds = useSyncExternalStore(
    subscribeHiddenRecipes,
    getHiddenRecipeIds,
    getServerHiddenRecipeIds
  );
  const visibleHistory = useMemo(
    () => history.filter((h) => !h.savedMeta || !hiddenIds.has(h.savedMeta.id)),
    [history, hiddenIds]
  );

  return (
    <RecipeContext.Provider
      value={{
        recipe,
        setRecipe,
        savedMeta,
        setSavedMeta,
        isLoading,
        setIsLoading,
        error,
        setError,
        history: visibleHistory,
        hasHydrated,
        removeFromHistory,
        updateRecipe,
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
}

export function useRecipe() {
  const context = useContext(RecipeContext);
  if (context === undefined) {
    throw new Error("useRecipe must be used within a RecipeProvider");
  }
  return context;
}
