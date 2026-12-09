"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { DateKey, TimeKey } from "@/lib/types";

/** What the create/edit dialog should show (components/shell/Composer.tsx). An `id` means edit. */
export type ComposeRequest =
  | { kind: "goal"; when?: "daily" | "weekly" | "milestone" }
  | { kind: "habit" }
  | { kind: "block"; id?: string; date?: DateKey; start?: TimeKey }
  | { kind: "entry"; id?: string };

interface ShellUi {
  paletteOpen: boolean;
  setPaletteOpen: (v: boolean) => void;
  sheetOpen: boolean;
  setSheetOpen: (v: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (v: boolean) => void;
  composing: ComposeRequest | null;
  compose: (r: ComposeRequest | null) => void;
}

const ShellCtx = createContext<ShellUi | null>(null);
export function useShellUi() {
  const ctx = useContext(ShellCtx);
  if (!ctx) throw new Error("useShellUi must be used inside <AppProviders>");
  return ctx;
}

/** Which of the app-wide overlays is open. */
export function ShellUiProvider({ children }: { children: ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [composing, compose] = useState<ComposeRequest | null>(null);
  const value = useMemo(
    () => ({ paletteOpen, setPaletteOpen, sheetOpen, setSheetOpen, shortcutsOpen, setShortcutsOpen, composing, compose }),
    [paletteOpen, sheetOpen, shortcutsOpen, composing],
  );
  return <ShellCtx.Provider value={value}>{children}</ShellCtx.Provider>;
}
