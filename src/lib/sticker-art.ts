import { BRAND_ICONS_BY_ID, type BrandIconId } from "@/lib/brand-icons";

/**
 * Bakes a brand icon into a die-cut sticker: the artwork on a white outline
 * that follows its alpha. Baked once per icon and stroke into a PNG data URL,
 * so each sticker is a single <img> (cheap to animate and to export per frame).
 *
 * The stickers the site uses are saved in `public/assets/stickers`, already baked, so
 * their outlines never depend on the browser. Anything else is baked on the fly.
 */

const ART_HEIGHT = 320; // px the artwork is baked at
const OUTLINE_STEPS = 32;

/** Stroke width ÷ artwork height shared by most stickers. */
export const STICKER_STROKE_RATIO = 0.09;

/**
 * Saved stickers, as icon and stroke ratio in thousandths: the file is `<icon>-<ratio>.webp`.
 * If an icon's artwork changes, its file here has to be baked again.
 */
export const SAVED_STICKERS: [BrandIconId, string][] = [
  ["book", "090"],
  ["bread", "090"],
  ["cookie", "090"],
  ["cutting-board", "090"],
  ["dumplings", "090"],
  ["egg", "090"],
  ["egg-timer", "090"],
  ["greek-salad", "090"],
  ["knife", "059"],
  ["knife", "090"],
  ["measuring-cup", "090"],
  ["negi-studio", "067"],
  ["pan", "090"],
  ["pasta", "090"],
  ["pie", "090"],
  ["pop-up-ad", "083"],
  ["pot", "090"],
  ["ramen", "090"],
  ["rolling-pin", "090"],
  ["salt-shaker", "090"],
  ["saucepan", "090"],
  ["skillet-eggs", "090"],
  ["spatula", "090"],
  ["sushi", "090"],
  ["taco", "090"],
  ["tomato", "090"],
  ["whisk", "090"],
  ["wooden-spoon", "090"],
];

const saved = new Map(
  SAVED_STICKERS.map(([icon, ratio]) => [
    `${BRAND_ICONS_BY_ID[icon].src}|0.${ratio}`,
    `/assets/stickers/${icon}-${ratio}.webp`,
  ])
);

const cache = new Map<string, string>(saved);
const pending = new Set<string>();
const listeners = new Set<() => void>();

/** Outline padding baked around the artwork, in the artwork's own px. */
export function stickerArtPadding(strokeRatio: number, artworkHeight: number) {
  return ((Math.ceil(strokeRatio * ART_HEIGHT) + 1) * artworkHeight) / ART_HEIGHT;
}

export function stickerArtKey(src: string, strokeRatio: number) {
  return `${src}|${strokeRatio.toFixed(3)}`;
}

export function subscribeStickerArt(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The saved sticker only, so the server and the first render agree. */
export function savedStickerArt(key: string) {
  return saved.get(key);
}

export function peekStickerArt(key: string) {
  return cache.get(key);
}

/** Starts baking if needed. `strokeRatio` is stroke width ÷ artwork height. */
export function requestStickerArt(src: string, strokeRatio: number) {
  const key = stickerArtKey(src, strokeRatio);
  if (cache.has(key) || pending.has(key)) return;
  pending.add(key);
  bake(src, strokeRatio)
    .then((url) => {
      cache.set(key, url);
      listeners.forEach((listener) => listener());
    })
    .catch(() => {})
    .finally(() => pending.delete(key));
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function bake(src: string, strokeRatio: number) {
  const img = await loadImage(src);
  const artHeight = ART_HEIGHT;
  const artWidth = Math.round((img.naturalWidth / img.naturalHeight) * artHeight);
  const stroke = strokeRatio * artHeight;
  const pad = Math.ceil(stroke) + 1; // keep in sync with stickerArtPadding

  const silhouette = document.createElement("canvas");
  silhouette.width = artWidth;
  silhouette.height = artHeight;
  const sctx = silhouette.getContext("2d")!;
  sctx.drawImage(img, 0, 0, artWidth, artHeight);
  sctx.globalCompositeOperation = "source-in";
  sctx.fillStyle = "#fff";
  sctx.fillRect(0, 0, artWidth, artHeight);

  const canvas = document.createElement("canvas");
  canvas.width = artWidth + pad * 2;
  canvas.height = artHeight + pad * 2;
  const ctx = canvas.getContext("2d")!;
  if (stroke > 0) {
    for (let i = 0; i < OUTLINE_STEPS; i++) {
      const angle = (i / OUTLINE_STEPS) * 2 * Math.PI;
      ctx.drawImage(silhouette, pad + Math.cos(angle) * stroke, pad + Math.sin(angle) * stroke);
    }
    ctx.drawImage(silhouette, pad, pad);
  }
  ctx.drawImage(img, pad, pad, artWidth, artHeight);
  return canvas.toDataURL("image/png");
}
