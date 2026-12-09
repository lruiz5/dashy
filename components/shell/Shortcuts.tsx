"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef } from "react";
import { Dialog, DialogBody } from "@/components/ui/Dialog";
import { setAppearance, useAppearance } from "@/lib/use-appearance";
import { useTimer } from "./timer";
import { useShellUi } from "./ui";

/** G, then one of these letters. */
const GO_TO: Record<string, { label: string; href: string }> = {
  t: { label: "Today", href: "/today" },
  f: { label: "Focus", href: "/focus/timer" },
  g: { label: "Goals", href: "/goals/daily" },
  h: { label: "Habits", href: "/habits/tracker" },
  p: { label: "Planner", href: "/planner/day" },
  w: { label: "Wellness", href: "/wellness/water" },
  j: { label: "Journal", href: "/journal/entries" },
  i: { label: "Insights", href: "/insights" },
  s: { label: "Settings", href: "/settings/profile" },
};

export const SHORTCUTS: { label: string; keys: string[] }[] = [
  { label: "Search", keys: ["⌘ / Ctrl", "K"] },
  { label: "Start or pause the timer", keys: ["F"] },
  { label: "New goal", keys: ["N"] },
  { label: "Fold or open the sidebar", keys: ["["] },
  { label: "Show all shortcuts", keys: ["?"] },
];

const GO_TO_SHORTCUTS = Object.entries(GO_TO).map(([key, { label }]) => ({ label: `Go to ${label}`, keys: ["G", key.toUpperCase()] }));

const isTyping = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/** Listens for the shortcuts and shows the list of them when asked. */
export function Shortcuts() {
  const ui = useShellUi();
  const timer = useTimer();
  const router = useRouter();
  const { sidebar } = useAppearance();
  const goPressedAt = useRef(0);

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if ((e.metaKey || e.ctrlKey) && key === "k") {
      e.preventDefault();
      // A dialog covers the palette, so leave it alone until the dialog is closed.
      if (!document.querySelector("dialog[open]")) ui.setPaletteOpen(!ui.paletteOpen);
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || isTyping(e.target)) return;
    if (document.querySelector("dialog[open], [aria-modal='true']")) return;

    const afterGo = e.timeStamp - goPressedAt.current < 1200;
    goPressedAt.current = 0;
    if (afterGo && key in GO_TO) {
      router.push(GO_TO[key].href);
    } else if (key === "g") {
      goPressedAt.current = e.timeStamp;
    } else if (key === "f") {
      timer.toggle();
    } else if (key === "n") {
      ui.compose({ kind: "goal" });
    } else if (key === "[") {
      setAppearance({ sidebar: sidebar === "collapsed" ? "expanded" : "collapsed" });
    } else if (key === "?") {
      ui.setShortcutsOpen(true);
    } else {
      return;
    }
    e.preventDefault();
  });

  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  if (!ui.shortcutsOpen) return null;
  return (
    <Dialog title="Keyboard shortcuts" subtitle="They work anywhere except while you type." onClose={() => ui.setShortcutsOpen(false)}>
      <DialogBody className="pb-5">
        <ShortcutList items={[...SHORTCUTS, ...GO_TO_SHORTCUTS]} />
      </DialogBody>
    </Dialog>
  );
}

export function ShortcutList({ items }: { items: { label: string; keys: string[] }[] }) {
  return (
    <ul className="flex flex-col">
      {items.map((s) => (
        <li key={s.label} className="flex min-h-11 items-center justify-between gap-3 border-b border-line py-1.5 text-md font-semibold last:border-b-0">
          <span className="min-w-0">{s.label}</span>
          <span className="flex shrink-0 gap-1">
            {s.keys.map((k) => (
              <kbd key={k} className="grid h-6 min-w-6 place-items-center rr-6 bg-well-strong px-1.5 text-2xs font-bold text-ink-2 well-ring">
                {k}
              </kbd>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}
