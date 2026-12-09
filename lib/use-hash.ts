"use client";

import { useSyncExternalStore } from "react";

/**
 * The part of the URL after "#", used for "which day" in the planner and "which entry" in the journal,
 * so those views can be linked to. Next's own navigation does not fire `hashchange`, hence `setHash` and,
 * for links that only change the hash, the browser's Navigation API.
 */
const CHANGED = "dashy:hash";

function subscribe(onChange: () => void) {
  const events = ["hashchange", "popstate", CHANGED];
  const { navigation } = window as { navigation?: EventTarget }; // not in TypeScript's DOM types yet
  events.forEach((e) => window.addEventListener(e, onChange));
  navigation?.addEventListener("currententrychange", onChange);
  return () => {
    events.forEach((e) => window.removeEventListener(e, onChange));
    navigation?.removeEventListener("currententrychange", onChange);
  };
}

export const useHash = () =>
  useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1),
    () => "",
  );

/** Changes the hash of the current page without adding a history step. */
export function setHash(value: string) {
  window.history.replaceState(null, "", value ? `#${value}` : window.location.pathname);
  window.dispatchEvent(new Event(CHANGED));
}
