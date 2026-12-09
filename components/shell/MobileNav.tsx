"use client";

import { CalendarDays, CalendarPlus, Ellipsis, Home, NotebookPen, Repeat, SquareCheckBig, Target, Timer, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { NAV, defaultHref } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { useShellUi, type ComposeRequest } from "./ui";

const TABS = [
  { href: "/today", label: "Today", icon: Home },
  { href: "/focus/timer", label: "Focus", icon: Timer },
  { href: "/habits/tracker", label: "Habits", icon: SquareCheckBig },
  { href: "/planner/day", label: "Plan", icon: CalendarDays },
];

/** Fixed bottom tab bar (<761px). */
export function BottomTabs() {
  const pathname = usePathname();
  const { sheetOpen, setSheetOpen } = useShellUi();
  const isActive = (href: string) => pathname.startsWith("/" + href.split("/")[1]);
  const inMore = !TABS.some((t) => isActive(t.href));
  return (
    <nav
      aria-label="Quick navigation"
      className="glass fixed inset-x-2.5 bottom-2.5 z-40 grid h-16 grid-cols-5 gap-1 rr-18 p-1.5 tab:hidden"
    >
      {TABS.map((t) => {
        const active = isActive(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 rr-12 text-2xs font-bold transition-colors",
              active ? "bg-accent text-on-accent" : "text-ink-2",
            )}
          >
            <t.icon size={18} strokeWidth={1.9} aria-hidden />
            {t.label}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={() => setSheetOpen(true)}
        aria-expanded={sheetOpen}
        className={cn("flex flex-col items-center justify-center gap-0.5 rr-12 text-2xs font-bold", inMore ? "bg-accent text-on-accent" : "text-ink-2")}
      >
        <Ellipsis size={18} aria-hidden />
        More
      </button>
    </nav>
  );
}

/** Bottom sheet with quick actions and every page (hamburger / More). */
export function MobileSheet() {
  const { sheetOpen, setSheetOpen, compose } = useShellUi();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen, setSheetOpen]);

  if (!sheetOpen) return null;
  const go = (href: string) => {
    setSheetOpen(false);
    router.push(href);
  };
  const quick: { label: string; icon: LucideIcon; request: ComposeRequest }[] = [
    { label: "New goal", icon: Target, request: { kind: "goal" } },
    { label: "New habit", icon: Repeat, request: { kind: "habit" } },
    { label: "Plan a block", icon: CalendarPlus, request: { kind: "block" } },
    { label: "Journal entry", icon: NotebookPen, request: { kind: "entry" } },
  ];

  return (
    <div className="fixed inset-0 z-[60] tab:hidden" role="dialog" aria-modal="true" aria-label="All pages">
      <button type="button" aria-label="Close menu" className="absolute inset-0 bg-[var(--veil)]" onClick={() => setSheetOpen(false)} />
      <div className="pop absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-[22px]" style={{ animation: "rise-in .25s var(--ease) both" }}>
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line-strong" aria-hidden />
        <div className="flex items-start justify-between px-5 pt-3 pb-3">
          <div>
            <div className="text-2xl font-semibold">Dashy</div>
            <div className="text-sm text-muted">Every page</div>
          </div>
          <button type="button" onClick={() => setSheetOpen(false)} aria-label="Close" className="grid size-9 place-items-center rr-10 text-ink-2 hover:bg-hover">
            <X size={18} aria-hidden />
          </button>
        </div>
        <div className="scroll-thin overflow-y-auto px-4 pb-6">
          <div className="mb-4 grid grid-cols-4 gap-2">
            {quick.map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => {
                  setSheetOpen(false);
                  compose(q.request);
                }}
                className="flex flex-col items-center gap-1.5 rr-12 bg-accent-soft px-1 py-3 text-xs font-semibold text-accent-text"
              >
                <q.icon size={18} aria-hidden />
                {q.label}
              </button>
            ))}
          </div>
          <ul className="flex flex-col gap-1">
            {NAV.map((s) => {
              const active = pathname.startsWith(s.href);
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => go(defaultHref(s))}
                    className={cn("flex h-12 w-full items-center gap-3 rr-12 px-2 text-lg font-semibold", active ? "bg-well-strong" : "hover:bg-hover")}
                  >
                    <span className="grid size-8 place-items-center rr-9 bg-accent-soft text-accent-text">
                      <s.icon size={16} aria-hidden />
                    </span>
                    {s.label}
                  </button>
                  {s.tabs && (
                    <div className="flex flex-wrap gap-1.5 pt-1 pb-2 pl-[52px]">
                      {s.tabs.map((t) => (
                        <button
                          key={t.slug}
                          type="button"
                          onClick={() => go(`${s.href}/${t.slug}`)}
                          className="h-8 rr-9 bg-well px-3 text-sm font-semibold text-ink-2 well-ring"
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
