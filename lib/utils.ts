import type { AreaId } from "./types";

/** Join class names, skipping falsy values. */
export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export const AREAS: AreaId[] = ["work", "health", "mind", "learning", "home"];

export const AREA_LABEL: Record<AreaId, string> = {
  work: "Work",
  health: "Health",
  mind: "Mind",
  learning: "Learning",
  home: "Home",
};

/** CSS colour value for an area (theme-aware via CSS variables). */
export function areaColor(area: AreaId) {
  return `var(--area-${area})`;
}

export function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

/** "1 goal", "3 goals" */
export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

export const firstNameOf = (name: string) => name.trim().split(/\s+/)[0] ?? "";

export function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase();
}
