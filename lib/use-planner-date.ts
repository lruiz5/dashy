"use client";

import { useNow } from "./data-store";
import { addDays } from "./dates";
import type { DateKey } from "./types";
import { setHash, useHash } from "./use-hash";

/** The day open in Planner > Day: /planner/day#2026-12-24, or today without a date. */
export function usePlannerDate(): DateKey {
  const hash = useHash();
  const now = useNow();
  // addDays also turns an impossible date such as 2026-02-31 into a real one, so it no longer matches.
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(hash) && addDays(hash, 0) === hash;
  return valid ? hash : now.date;
}

export const setPlannerDate = (date: DateKey) => setHash(date);
