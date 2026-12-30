/**
 * Colors measured from the original artwork. Each material has a main tone, a
 * shade for the side away from the light, and sometimes a light or deep tone.
 */
export const color = {
  blue: { light: "#1788fd", main: "#0167ee", shade: "#0148ea", deep: "#014bb5", dark: "#0133a5" },
  sky: { light: "#5cc6ff", main: "#25aef8", shade: "#0486f5", deep: "#0166e4", dark: "#0166e4" },
  orange: { light: "#fdb93a", main: "#fb9901", shade: "#ec7c01", deep: "#d96a00", dark: "#d96a00" },
  red: { light: "#ff6a35", main: "#fb3e01", shade: "#d92402", deep: "#b81d02", dark: "#b81d02" },
  lemon: {
    light: "#fee98a",
    main: "#fdd421",
    shade: "#fdad01",
    deep: "#ec7c01",
    dark: "#ec7c01",
  },
  green: {
    light: "#83b92a",
    main: "#589601",
    shade: "#3f7a05",
    deep: "#15801f",
    dark: "#0f6318",
    glow: "#a5d150",
  },
  forest: { light: "#3f9a48", main: "#15801f", shade: "#0f6318", deep: "#0a4a11", dark: "#0a4a11" },
  cream: { light: "#fbfaf6", main: "#f2eee4", shade: "#e0dac8", deep: "#cfc7b0", dark: "#cfc7b0" },
  shell: { light: "#fef6e2", main: "#fdeecb", shade: "#f6cf98", deep: "#e6b173", dark: "#e6b173" },
  coral: { light: "#ff8350", main: "#ff5a1c", shade: "#e2330a", deep: "#b81d02", dark: "#b81d02" },
  pink: { light: "#ffc9b5", main: "#ffab93", shade: "#f58a72", deep: "#dc6550", dark: "#dc6550" },
  charcoal: {
    light: "#655a70",
    main: "#3b3d5a",
    shade: "#2a2d47",
    deep: "#211d2b",
    dark: "#211d2b",
  },
  wood: { light: "#f79a35", main: "#f37901", shade: "#e85801", deep: "#c94a00", dark: "#c94a00" },
  tan: { light: "#f0cd92", main: "#dda55c", shade: "#c48a40", deep: "#a65a21", dark: "#a65a21" },
  yolk: { light: "#fdc83a", main: "#fdad01", shade: "#fb8901", deep: "#ec7c01", dark: "#ec7c01" },
  butter: { light: "#fee6a2", main: "#fcdd78", shade: "#fdcf6b", deep: "#f3b94a", dark: "#f3b94a" },
  steel: { light: "#e6e6e5", main: "#d2d2d1", shade: "#a5a5a5", deep: "#8b8b8b", dark: "#8b8b8b" },
  brown: { light: "#c98a4b", main: "#a65a21", shade: "#84420f", deep: "#6b340a", dark: "#6b340a" },
  purple: { light: "#c763b4", main: "#a5358c", shade: "#7f2170", deep: "#641757", dark: "#641757" },
};

const TONES = ["light", "main", "shade", "deep", "dark"];
const darker = new Map(
  Object.values(color).flatMap((tones) =>
    TONES.map((name, i) => [tones[name], tones[TONES[i + 1] ?? name]]).reverse()
  )
);
/** The next tone down from a palette color. */
export const shadeOf = (paint) => darker.get(paint) ?? paint;
