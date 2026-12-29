export type TourTarget = "add-recipe" | "add-photo" | "library" | "search" | "settings";

export type TourStep = {
  target: TourTarget;
  title: string;
  body: string;
};

export const TOUR_STEPS: TourStep[] = [
  {
    target: "add-recipe",
    title: "Add your first recipe",
    body: "Paste a link or the recipe\u2019s text. Mizen turns it into ingredients and steps.",
  },
  {
    target: "add-photo",
    title: "Got a photo instead?",
    body: "Upload a picture of a cookbook page or a screenshot of a recipe.",
  },
  {
    target: "library",
    title: "Come back to it here",
    body: "Recipes you add are listed here. Tap the heart on one to add it to Favorites.",
  },
  {
    target: "search",
    title: "Find a recipe",
    body: "Search everything you\u2019ve saved.",
  },
  {
    target: "settings",
    title: "Set it up your way",
    body: "Pick your units, default servings, and light or dark theme.",
  },
];

export const TOUR_DONE_KEY = "mizen:onboarding-done";

export function readTourDone(): boolean {
  try {
    return localStorage.getItem(TOUR_DONE_KEY) === "true";
  } catch {
    return false;
  }
}

export function markTourDone() {
  try {
    localStorage.setItem(TOUR_DONE_KEY, "true");
  } catch {
    /* storage unavailable: the tour stays closed for this page view */
  }
}

/** The sidebar and the phone navigation mark the same targets, and only one of them is visible. */
export function findTourTarget(target: TourTarget): HTMLElement | null {
  const matches = document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`);
  return (
    [...matches].find((el) => el.getClientRects().length > 0 && !el.closest("[inert]")) ?? null
  );
}
