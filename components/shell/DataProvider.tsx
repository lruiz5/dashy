"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { DataCtx, createDataStore } from "@/lib/data-store";
import { RESTORING } from "@/lib/restore";
import type { AppData, Now } from "@/lib/types";

/** Puts the server's data into the browser store (lib/data-store.ts) and shares it with the app. */
export function DataProvider({ data, now, children }: { data: AppData; now: Now; children: ReactNode }) {
  const [store] = useState(() => createDataStore(data, now));
  const value = useMemo(() => ({ store, now }), [store, now]);

  // Runs after the components below have switched to the saved data, before the browser paints.
  useEffect(() => document.documentElement.removeAttribute(RESTORING), []);

  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}
