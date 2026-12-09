import { contrast, hexToOklch, oklchToHex, readableOn } from "./color";

/**
 * Colour presets. Each one takes its colours from a photo and brings its own backdrops.
 *
 * To add or change a preset, edit the list below. Hover, text and surface colours are worked out
 * from `primary`, `secondary` and `tint`, so they stay readable in both themes.
 * The image files come from scripts/build-preset-images.mjs.
 */
export const PRESET_IDS = ["fern", "ember", "bluehour", "tide", "lagoon"] as const;
export type PresetId = (typeof PRESET_IDS)[number];
export const DEFAULT_PRESET: PresetId = "fern";

export interface PresetColors {
  /** Buttons, the active page, focus ring, first chart colour. */
  primary: string;
  /** Goal lines, second chart colour. */
  secondary: string;
  /** A pale colour whose hue tints the cards, text and lines. */
  tint: string;
}

export interface Preset extends PresetColors {
  id: PresetId;
  name: string;
  /** 0..1: how much the backdrop is darkened in dark mode / lightened in light mode, for readable cards. */
  dim: number;
  wash: number;
  card: { alt: string; lines: [string, string] };
}

export const PRESETS: Preset[] = [
  {
    id: "fern",
    name: "Fern",
    primary: "#4c9f50", // sunlit frond
    secondary: "#c99a2e", // meadow gold
    tint: "#dfeae2",
    dim: 0.05,
    wash: 0.12,
    card: { alt: "A pink impatiens flower among dark green leaves", lines: ["Small things", "grow here."] },
  },
  {
    id: "ember",
    name: "Ember",
    primary: "#e8892b", // sun through haze
    secondary: "#6f9fb8", // pale evening sky
    tint: "#f1e4d8",
    dim: 0.35,
    wash: 0.16,
    card: { alt: "Orange and white koi crowding a dark pond", lines: ["Busy water.", "Calm swimmer."] },
  },
  {
    id: "bluehour",
    name: "Blue Hour",
    primary: "#5b8fe0", // sky between clouds
    secondary: "#e6a56c", // last light on the horizon
    tint: "#dde5f0",
    dim: 0.4,
    wash: 0.14,
    card: { alt: "Layers of indigo mountains under an orange sky", lines: ["One ridge", "at a time."] },
  },
  {
    id: "tide",
    name: "Tide",
    primary: "#b57cba", // violet cloud
    secondary: "#e88f92", // coral afterglow
    tint: "#ebe0ec",
    dim: 0.2,
    wash: 0.16,
    card: { alt: "Bright pink bougainvillea hanging over a grey gate", lines: ["Give it light.", "It climbs."] },
  },
  {
    id: "lagoon",
    name: "Lagoon",
    primary: "#3fa3b0", // teal upper sky
    secondary: "#eba575", // sun rays
    tint: "#dbe8ea",
    dim: 0.36,
    wash: 0.06,
    card: { alt: "Palm trees and a pink sky mirrored in a still pool", lines: ["Still water.", "Clear head."] },
  },
];

export const presetById = (id: PresetId) => PRESETS.find((p) => p.id === id) ?? PRESETS[0];

/* ---- Derived CSS variables --------------------------------------------------- */

/** Typical card colour behind text in each theme; link and icon colours are checked against these. */
const CARD_DARK = "#3a3d3c";
const CARD_LIGHT = "#dcdfdd";

/** CSS variables for a set of colours. Used for the presets and for custom colours from Settings. */
export function colorVars({ primary, secondary, tint }: PresetColors): Record<string, string> {
  const p = hexToOklch(primary);
  const t = hexToOklch(tint);
  const darkInk = oklchToHex({ l: 0.2, c: 0.02, h: p.h });
  return {
    "--accent": primary,
    "--accent-hover": oklchToHex({ ...p, l: Math.min(0.95, p.l + 0.035) }),
    "--on-accent": contrast(darkInk, primary) >= contrast("#ffffff", primary) ? darkInk : "#ffffff",
    "--accent-text-dark": readableOn(primary, CARD_DARK, "lighter"),
    "--accent-text-light": readableOn(primary, CARD_LIGHT, "darker"),
    "--accent-2": secondary,
    "--accent-2-text-dark": readableOn(secondary, CARD_DARK, "lighter"),
    "--accent-2-text-light": readableOn(secondary, CARD_LIGHT, "darker"),
    // Surfaces are built from a hue and a strength (see app/globals.css), so any tint stays soft.
    "--hue": t.h.toFixed(1),
    "--tint-c": Math.min(3, t.c / 0.013).toFixed(2),
  };
}

export const presetImage = (id: PresetId, kind: "dark" | "light" | "card" | "thumb", small = false) =>
  `/images/presets/${id}-${kind}${small ? "-sm" : ""}.webp`;

const block = (selector: string, vars: Record<string, string>) =>
  `${selector}{${Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(";")}}`;

/** The stylesheet for all presets, inlined once in app/layout.tsx. Browsers only download the active photos. */
export const PRESET_CSS = PRESETS.map((p) => {
  const selector = p.id === DEFAULT_PRESET ? `:root,[data-preset="${p.id}"]` : `[data-preset="${p.id}"]`;
  const photos = (small: boolean) => ({
    "--photo-dark": `url(${presetImage(p.id, "dark", small)})`,
    "--photo-light": `url(${presetImage(p.id, "light", small)})`,
  });
  return [
    block(selector, {
      ...colorVars(p),
      ...photos(false),
      "--photo-card": `url(${presetImage(p.id, "card")})`,
      "--photo-dim": String(p.dim),
      "--photo-wash": String(p.wash),
    }),
    `@media (width < 761px){${block(selector, photos(true))}}`,
    // Markup for one preset only, e.g. the photo-card caption: <div data-for-preset="ember">
    `html:not([data-preset="${p.id}"]) [data-for-preset="${p.id}"]{display:none}`,
  ].join("");
}).join("");
