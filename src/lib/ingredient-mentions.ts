import { findIngredientIcon } from "./ingredient-icon";

/** Where a text names an ingredient, and the id of the illustration for it. */
export type Mention = { start: number; end: number; icon: string };

/** Every run of words in a name, such as "white miso", "miso paste" and "miso". */
function* phrases(name: string) {
  for (const piece of name.replace(/\([^)]*\)/g, ",").split(/[,;/]|\bor\b|\band\b/i)) {
    const words = piece.match(/[\p{L}\p{M}'’-]+/gu) ?? [];
    for (let from = 0; from < words.length; from++) {
      for (let to = from + 1; to <= words.length; to++) yield words.slice(from, to);
    }
  }
}

/** What a name comes down to: "oil" for "extra virgin olive oil, plus more". */
const lastWord = (name: string) => {
  const [piece] = name.replace(/\([^)]*\)/g, " ").split(/[,;/]/);
  // "Half and half" would come down to "half".
  if (/\b(?:and|or)\b/i.test(piece)) return undefined;
  return piece
    .match(/[\p{L}\p{M}'’-]+/gu)
    ?.at(-1)
    ?.toLowerCase();
};

/** Finds the words with any spacing, and as a singular or a plural. */
const finder = (words: string[]) => {
  const all = words.join("\\s+");
  const one = all
    .replace(/ies$/i, "y")
    .replace(/oes$/i, "o")
    .replace(/([^s])s$/i, "$1");
  const many = one.replace(/y$/i, "(?:y|ies)");
  return new RegExp(`(?<![\\p{L}-])(?:${all}|${many}(?:e?s)?)(?![\\p{L}-])`, "giu");
};

/**
 * The first place a text names each ingredient, in reading order. Directions shorten
 * names, so "miso" counts for "white miso paste". A shorter name only counts when it has
 * the same illustration, which keeps "brown" from standing for "brown sugar", or when it
 * is the last word and no other ingredient ends in it, like "oil" for "olive oil".
 */
export function ingredientMentions(text: string, ingredients: string[]): Mention[] {
  const names = [...new Set(ingredients)];
  const endings = names.map(lastWord);
  const wanted = names.flatMap((name, ingredient) => {
    const icon = findIngredientIcon(name);
    if (!icon) return [];
    const ending = endings[ingredient];
    const own = ending && endings.filter((other) => other === ending).length === 1;
    return [...phrases(name)]
      .filter(
        (words) =>
          findIngredientIcon(words.join(" ")) === icon ||
          (own && words.length === 1 && words[0].toLowerCase() === ending)
      )
      .map((words) => ({ words, icon, ingredient }));
  });
  // Longer names first, so "tomato paste" is not taken for a tomato.
  wanted.sort((a, b) => b.words.length - a.words.length);

  const found: Mention[] = [];
  const done = new Set<number>();
  for (const { words, icon, ingredient } of wanted) {
    if (done.has(ingredient)) continue;
    for (const match of text.matchAll(finder(words))) {
      const start = match.index;
      const end = start + match[0].length;
      const taken = found.find((other) => start < other.end && end > other.start);
      if (taken && taken.icon !== icon) continue;
      // Two ingredients with one name, such as butter for the dough and for the pan.
      if (!taken) found.push({ start, end, icon });
      done.add(ingredient);
      break;
    }
  }
  return found.sort((a, b) => a.start - b.start);
}
