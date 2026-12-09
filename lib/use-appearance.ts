"use client";

import { useSyncExternalStore } from "react";
import {
  APPEARANCE_KEY,
  DEFAULT_APPEARANCE,
  attributesFor,
  normalize,
  variablesFor,
  type Appearance,
  type ResolvedTheme,
} from "./appearance";

interface State extends Appearance {
  /** The theme on screen, with "system" resolved. */
  resolved: ResolvedTheme;
}

const SERVER_STATE: State = { ...DEFAULT_APPEARANCE, resolved: "dark" };
const LIGHT_QUERY = "(prefers-color-scheme: light)";

let state: State | null = null;
let appliedVars: string[] = [];
const listeners = new Set<() => void>();

function withTheme(a: Appearance): State {
  const system = window.matchMedia(LIGHT_QUERY).matches ? "light" : "dark";
  return { ...a, resolved: a.theme === "system" ? system : a.theme };
}

function getState(): State {
  if (!state) {
    let saved: unknown;
    try {
      saved = JSON.parse(localStorage.getItem(APPEARANCE_KEY) || "{}");
    } catch {
      /* blocked or unreadable storage: use the defaults */
    }
    const a = normalize(saved);
    appliedVars = Object.keys(variablesFor(a));
    state = withTheme(a);
  }
  return state;
}

function applyToPage(s: State) {
  const el = document.documentElement;
  el.setAttribute("data-theme", s.resolved);
  for (const [k, v] of Object.entries(attributesFor(s))) el.setAttribute(k, v);
  const vars = variablesFor(s);
  for (const k of appliedVars) if (!(k in vars)) el.style.removeProperty(k);
  for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
  appliedVars = Object.keys(vars);
}

/** Puts the latest state on the page and tells React. */
function flush() {
  applyToPage(getState());
  listeners.forEach((l) => l());
}

export function setAppearance(patch: Partial<Appearance>, opts: { transition?: boolean } = {}) {
  const a = normalize({ ...getState(), ...patch });
  try {
    // attrs + vars are what the <head> script replays on the next load.
    localStorage.setItem(APPEARANCE_KEY, JSON.stringify({ ...a, attrs: attributesFor(a), vars: variablesFor(a) }));
  } catch {
    /* storage unavailable: still apply for this session */
  }
  // Set straight away so a second change made during the fade builds on this one.
  state = withTheme(a);
  const calm = a.motion === "calm" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (opts.transition && !calm && "startViewTransition" in document) document.startViewTransition(flush);
  else flush();
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const mq = window.matchMedia(LIGHT_QUERY);
  const onSystemChange = () => {
    const next = withTheme(getState());
    if (next.resolved === getState().resolved) return;
    state = next;
    flush();
  };
  mq.addEventListener("change", onSystemChange);
  return () => {
    listeners.delete(onChange);
    mq.removeEventListener("change", onSystemChange);
  };
}

/** Current appearance. Renders the defaults on the server, then the saved values after hydration. */
export function useAppearance() {
  return useSyncExternalStore(subscribe, getState, () => SERVER_STATE);
}
