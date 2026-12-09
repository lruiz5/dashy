"use client";

import { ChevronDown, CircleHelp, Keyboard, Search, Sunrise } from "lucide-react";
import { useState } from "react";
import { SHORTCUTS, ShortcutList } from "@/components/shell/Shortcuts";
import { useShellUi } from "@/components/shell/ui";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { SearchField } from "@/components/ui/Fields";
import { cn } from "@/lib/utils";
import { GUIDES } from "./guides";

const FEATURED = [...SHORTCUTS.slice(0, 3), { label: "Go to Today", keys: ["G", "T"] }, ...SHORTCUTS.slice(3)];

export function GuidesView() {
  const { setShortcutsOpen } = useShellUi();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(GUIDES[0].id);
  const term = query.trim().toLowerCase();
  const found = GUIDES.filter((g) => !term || `${g.topic} ${g.question} ${g.answer}`.toLowerCase().includes(term));

  return (
    <div className="grid grid-cols-1 items-start gap-[var(--gap)] lap:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card index={1}>
        <CardHeader title="Questions" icon={CircleHelp} />
        <div className="mb-2 max-w-[340px]">
          <SearchField icon={Search} label="Search the answers" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <ul>
          {found.map((g) => {
            const isOpen = open === g.id;
            return (
              <li key={g.id} className="border-b border-line last:border-b-0">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`guide-${g.id}`}
                    onClick={() => setOpen(isOpen ? null : g.id)}
                    className="flex min-h-[54px] w-full items-center gap-3 rr-8 py-3 text-left text-base font-semibold max-tab:flex-wrap max-tab:gap-y-1"
                  >
                    <span className="rr-6 bg-accent-soft px-2 py-0.5 text-2xs font-bold tracking-[0.06em] text-accent-text uppercase">{g.topic}</span>
                    <span className="min-w-0 flex-1 max-tab:order-3 max-tab:basis-full">{g.question}</span>
                    <ChevronDown size={16} className={cn("shrink-0 text-ink-2 transition-transform duration-200 max-tab:ml-auto", isOpen && "rotate-180")} aria-hidden />
                  </button>
                </h3>
                <p id={`guide-${g.id}`} hidden={!isOpen} className="max-w-[62ch] pb-4 text-md leading-relaxed text-ink-2">
                  {g.answer}
                </p>
              </li>
            );
          })}
          {found.length === 0 && <li className="py-10 text-center text-md text-muted">No answer mentions “{query.trim()}”.</li>}
        </ul>
      </Card>

      <div className="flex min-w-0 flex-col gap-[var(--gap)]">
        <Card index={2}>
          <CardHeader
            title="Shortcuts"
            icon={Keyboard}
            className="mb-1"
            action={
              <Button size="sm" onClick={() => setShortcutsOpen(true)}>
                All
              </Button>
            }
          />
          <ShortcutList items={FEATURED} />
        </Card>
        <Card index={3}>
          <CardHeader title="First five minutes" icon={Sunrise} />
          <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-md leading-relaxed text-ink-2 marker:font-bold marker:text-accent-text">
            <li>Put three goals on Today, no more.</li>
            <li>Give the hardest one a block in the planner.</li>
            <li>Press F and work until the timer sounds.</li>
          </ol>
        </Card>
      </div>
    </div>
  );
}
