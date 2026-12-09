"use client";

import { ArrowRight, CalendarDays, Flag, NotebookPen, Repeat, Search, Target, type LucideIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useData, useNow } from "@/lib/data-store";
import { fmtDayMonthYear, fmtShort } from "@/lib/dates";
import { NAV, defaultHref } from "@/lib/nav";
import type { AppData, DateKey } from "@/lib/types";
import { setHash } from "@/lib/use-hash";
import { cn } from "@/lib/utils";
import { useShellUi } from "./ui";

interface Row {
  id: string;
  group: string;
  title: string;
  sub: string;
  href: string;
  icon: LucideIcon;
}

/** Everything that can be found, apart from the top-level pages. */
function searchRows(d: AppData, today: DateKey): Row[] {
  return [
    ...NAV.flatMap((s) => (s.tabs ?? []).map((t) => ({ id: `tab-${s.id}-${t.slug}`, group: "Pages", title: t.label, sub: s.label, href: `${s.href}/${t.slug}`, icon: s.icon }))),
    ...d.goals.map((g) => ({
      id: g.id,
      group: "Goals",
      title: g.title,
      sub: `${g.done ? "Done" : "Open"} ${g.kind === "daily" ? "today" : "this week"}`,
      href: `/goals/${g.kind}`,
      icon: Target,
    })),
    ...d.milestones.map((m) => ({ id: m.id, group: "Milestones", title: m.title, sub: `Due ${fmtDayMonthYear(m.due)}`, href: "/goals/milestones", icon: Flag })),
    ...d.habits.map((h) => ({ id: h.id, group: "Habits", title: h.name, sub: h.cue, href: "/habits/tracker", icon: Repeat })),
    ...d.plan
      .filter((b) => b.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start))
      .map((b) => ({ id: b.id, group: "Plan", title: b.title, sub: `${fmtShort(b.date)} · ${b.start}`, href: `/planner/day#${b.date}`, icon: CalendarDays })),
    ...d.journal.map((e) => ({
      id: e.id,
      group: "Journal",
      title: e.title,
      sub: [fmtShort(e.date), ...e.tags.map((t) => `#${t}`)].join(" · "),
      href: `/journal/entries#${e.id}`,
      icon: NotebookPen,
    })),
  ];
}

export function CommandPalette() {
  const { paletteOpen, setPaletteOpen } = useShellUi();
  // Mounting the dialog fresh on each open resets query + selection.
  return paletteOpen ? <PaletteDialog onClose={() => setPaletteOpen(false)} /> : null;
}

function PaletteDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const data = useData();
  const now = useNow();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const pages: Row[] = useMemo(
    () =>
      NAV.map((s) => ({
        id: `page-${s.id}`,
        group: "Go to",
        title: s.label,
        sub: s.tabs ? s.tabs.map((t) => t.label).join(" · ") : "Page",
        href: defaultHref(s),
        icon: s.icon,
      })),
    [],
  );

  const rows: Row[] = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return pages;
    const match = (r: { title: string; sub: string }) => r.title.toLowerCase().includes(term) || r.sub.toLowerCase().includes(term);
    // Pages match on their own name here; their tabs are separate rows.
    const found = pages.filter((p) => p.title.toLowerCase().includes(term)).map((p) => ({ ...p, group: "Pages" }));
    return [...found, ...searchRows(data, now.date).filter(match)];
  }, [q, pages, data, now]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const open = (r: Row | undefined) => {
    if (!r) return;
    onClose();
    const [path, hash] = r.href.split("#");
    if (hash && path === pathname) setHash(hash);
    else router.push(r.href);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(rows.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      open(rows[active]);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Search">
      <button type="button" aria-label="Close search" className="absolute inset-0 bg-[var(--veil)] backdrop-blur-[2px]" onClick={onClose} />
      <div className="pop pop-in absolute top-[max(16px,9vh)] left-1/2 flex max-h-[min(560px,80dvh)] w-[min(580px,calc(100vw-20px))] -translate-x-1/2 flex-col overflow-hidden rr-16">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={18} className="text-muted" aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKey}
            placeholder="Search goals, habits, plans…"
            aria-label="Search"
            aria-controls="palette-results"
            aria-activedescendant={rows[active] ? `pal-${rows[active].id}` : undefined}
            className="h-14 flex-1 bg-transparent text-xl outline-none placeholder:text-faint"
          />
          <kbd className="rr-6 bg-well-strong px-1.5 py-0.5 text-2xs font-bold text-muted">esc</kbd>
        </div>
        <ul id="palette-results" ref={listRef} role="listbox" className="scroll-thin flex-1 overflow-y-auto p-2">
          {rows.length === 0 && <li className="px-3 py-8 text-center text-md text-muted">Nothing matches “{q}”.</li>}
          {rows.map((r, i) => {
            const header = i === 0 || rows[i - 1].group !== r.group ? r.group : null;
            return (
              <li key={r.id} role="presentation">
                {header && <div className="label-caps px-2.5 pt-2 pb-1.5">{header}</div>}
                <div
                  id={`pal-${r.id}`}
                  data-idx={i}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => open(r)}
                  className={cn("flex cursor-pointer items-center gap-3 rr-10 px-2.5 py-2", i === active && "bg-well-strong")}
                >
                  <span className="grid size-8 shrink-0 place-items-center rr-9 bg-well text-ink-2 well-ring">
                    <r.icon size={16} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate text-md font-semibold">{r.title}</span>
                    <span className="block truncate text-xs text-muted">{r.sub}</span>
                  </span>
                  <ArrowRight size={15} className={cn("text-muted", i !== active && "opacity-0")} aria-hidden />
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-4 border-t border-line px-4 py-2 text-xs font-semibold text-muted">
          <span className="flex items-center gap-1.5">
            <kbd className="rr-5 bg-well-strong px-1.5 font-bold">↑↓</kbd> move
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="rr-5 bg-well-strong px-1.5 font-bold">↵</kbd> open
          </span>
        </div>
      </div>
    </div>
  );
}
