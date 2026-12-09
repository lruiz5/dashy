"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * False during server render / prerender and the hydration pass, true after.
 * Use to gate browser-only widgets (e.g. charts that measure the DOM or
 * generate random ids) without hydration mismatches.
 */
export function useIsClient() {
  return useSyncExternalStore(noop, () => true, () => false);
}
