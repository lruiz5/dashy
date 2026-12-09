import { colorVars, DEFAULT_PRESET, PRESET_IDS, presetById, type PresetColors, type PresetId } from "./presets";

/**
 * Appearance preferences. They are saved to localStorage and applied to <html> as data attributes
 * and CSS variables, so the stylesheet can react before React hydrates.
 * The React side (useAppearance, setAppearance) is in lib/use-appearance.ts.
 */
export type ThemeChoice = "dark" | "light" | "system";
export type ResolvedTheme = "dark" | "light";
export type SidebarState = "expanded" | "collapsed";
export type TextSize = "s" | "m" | "l" | "xl";

export interface Appearance {
  v: 1;
  theme: ThemeChoice;
  preset: PresetId;
  /** Colours changed by hand on top of the preset. Cleared when another preset is picked. */
  custom: Partial<PresetColors>;
  textSize: TextSize;
  heading: "sans" | "serif";
  surface: "glass" | "solid";
  density: "comfortable" | "compact";
  motion: "full" | "calm";
  /** Halo on the main button and active page, 0-100. */
  glow: number;
  /** Card corner radius in px; smaller parts scale with it. */
  radius: number;
  /** Keyboard focus outline in px. */
  ring: number;
  sidebar: SidebarState;
}

export const APPEARANCE_KEY = "dashy:appearance";

export const DEFAULT_APPEARANCE: Appearance = {
  v: 1,
  theme: "dark",
  preset: DEFAULT_PRESET,
  custom: {},
  textSize: "m",
  heading: "sans",
  surface: "glass",
  density: "comfortable",
  motion: "full",
  glow: 0,
  radius: 16,
  ring: 2,
  sidebar: "expanded",
};

export const LIMITS = { glow: [0, 100], radius: [0, 24], ring: [2, 5] } as const;

const TEXT_SCALE: Record<TextSize, number> = { s: 0.93, m: 1, l: 1.08, xl: 1.16 };

const oneOf = <T extends string>(v: unknown, options: readonly T[], fallback: T): T =>
  options.includes(v as T) ? (v as T) : fallback;
const within = (v: unknown, [min, max]: readonly [number, number], fallback: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

/** Turns whatever was saved (older versions, hand edits) into a valid Appearance. */
export function normalize(raw: unknown): Appearance {
  const a = (raw && typeof raw === "object" ? raw : {}) as Partial<Record<keyof Appearance, unknown>>;
  const d = DEFAULT_APPEARANCE;
  const c = (a.custom && typeof a.custom === "object" ? a.custom : {}) as Record<string, unknown>;
  const custom: Partial<PresetColors> = {};
  for (const key of ["primary", "secondary", "tint"] as const) {
    const v = c[key];
    if (typeof v === "string" && /^#[0-9a-f]{6}$/.test(v)) custom[key] = v;
  }
  return {
    v: 1,
    theme: oneOf(a.theme, ["dark", "light", "system"], d.theme),
    preset: oneOf(a.preset, PRESET_IDS, d.preset),
    custom,
    textSize: oneOf(a.textSize, ["s", "m", "l", "xl"], d.textSize),
    heading: oneOf(a.heading, ["sans", "serif"], d.heading),
    surface: oneOf(a.surface, ["glass", "solid"], d.surface),
    density: oneOf(a.density, ["comfortable", "compact"], d.density),
    motion: oneOf(a.motion, ["full", "calm"], d.motion),
    glow: within(a.glow, LIMITS.glow, d.glow),
    radius: within(a.radius, LIMITS.radius, d.radius),
    ring: within(a.ring, LIMITS.ring, d.ring),
    sidebar: oneOf(a.sidebar, ["expanded", "collapsed"], d.sidebar),
  };
}

/** The preset's colours with any custom ones on top. */
export function colorsOf(a: Appearance): PresetColors {
  const { primary, secondary, tint } = presetById(a.preset);
  return { primary, secondary, tint, ...a.custom };
}

/** Attributes for <html>. `data-theme` is separate because "system" depends on the device. */
export function attributesFor(a: Appearance): Record<string, string> {
  return {
    "data-theme-choice": a.theme,
    "data-preset": a.preset,
    "data-heading": a.heading,
    "data-surface": a.surface,
    "data-density": a.density,
    "data-motion": a.motion,
    "data-sidebar": a.sidebar,
  };
}

/** Inline CSS variables for <html>: only what differs from the stylesheet's defaults. */
export function variablesFor(a: Appearance): Record<string, string> {
  const d = DEFAULT_APPEARANCE;
  return {
    ...(Object.keys(a.custom).length ? colorVars(colorsOf(a)) : {}),
    ...(a.textSize !== d.textSize ? { "--text-scale": String(TEXT_SCALE[a.textSize]) } : {}),
    ...(a.glow !== d.glow ? { "--glow": String(a.glow / 100) } : {}),
    ...(a.radius !== d.radius ? { "--radius": `${a.radius}px` } : {}),
    ...(a.ring !== d.ring ? { "--ring-w": `${a.ring}px` } : {}),
  };
}

/**
 * Runs in <head> before first paint (see app/layout.tsx), so there is no flash of the default look.
 * It replays the attributes and variables that setAppearance saved next to the preferences.
 */
export const APPEARANCE_SCRIPT = `(function(){try{var a=JSON.parse(localStorage.getItem("${APPEARANCE_KEY}")||"{}"),d=document.documentElement,t=a.theme||"dark",k;if(t==="system")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";d.setAttribute("data-theme",t==="light"?"light":"dark");d.setAttribute("data-theme-choice",a.theme||"dark");if(a.sidebar)d.setAttribute("data-sidebar",a.sidebar);if(${JSON.stringify(PRESET_IDS)}.indexOf(a.preset)>-1)d.setAttribute("data-preset",a.preset);for(k in a.attrs||{})if(k!=="data-preset")d.setAttribute(k,a.attrs[k]);for(k in a.vars||{})d.style.setProperty(k,a.vars[k])}catch(e){}})()`;
