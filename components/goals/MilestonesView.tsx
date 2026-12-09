"use client";

import { Check, Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { ComposeButton } from "@/components/shell/ComposeButton";
import { useToast } from "@/components/shell/toast";
import { Button, IconButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AreaFilter } from "@/components/ui/Fields";
import { ProgressBar } from "@/components/ui/Progress";
import { AreaTag } from "@/components/ui/StatusBadge";
import { useData, useNow, useStore } from "@/lib/data-store";
import { daysBetween, fmtDayMonthYear } from "@/lib/dates";
import { targetRatio } from "@/lib/selectors";
import type { AreaId, Milestone } from "@/lib/types";
import { plural } from "@/lib/utils";

export function MilestonesView() {
  const { milestones } = useData();
  const [filter, setFilter] = useState<AreaId | "all">("all");
  const visible = filter === "all" ? milestones : milestones.filter((m) => m.area === filter);

  return (
    <>
      <div className="glass rise-in mb-[var(--gap)] flex flex-wrap items-center justify-between gap-3 rounded-card px-3 py-2.5" style={{ "--i": 1 } as React.CSSProperties}>
        <AreaFilter value={filter} onChange={setFilter} />
        <ComposeButton request={{ kind: "goal", when: "milestone" }}>New milestone</ComposeButton>
      </div>
      {visible.length === 0 ? (
        <Card index={2} className="items-center py-14 text-center text-md text-muted">
          {milestones.length === 0 ? "No milestones yet. Pick something a few months away." : "No milestones in this area."}
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-[var(--gap)] tab:grid-cols-2 lap:grid-cols-3">
          {visible.map((m, i) => (
            <MilestoneCard key={m.id} milestone={m} index={2 + i} />
          ))}
        </ul>
      )}
    </>
  );
}

function MilestoneCard({ milestone: m, index }: { milestone: Milestone; index: number }) {
  const store = useStore();
  const now = useNow();
  const toast = useToast();
  const { current, total, unit, step = 1 } = m.target;
  const percent = unit === "%";
  const reached = current >= total;
  const daysLeft = daysBetween(now.date, m.due);

  return (
    <li className="glass card rise-in flex min-w-0 flex-col" style={{ "--i": index } as React.CSSProperties}>
      <AreaTag area={m.area} />
      <h2 className="mt-2.5 text-xl leading-snug font-semibold">{m.title}</h2>
      {m.note && <p className="mt-1 text-md text-ink-2">{m.note}</p>}
      <div className="mt-3 flex items-center gap-3">
        <ProgressBar value={targetRatio(m.target)} height={8} label={`${m.title} progress`} />
        <span className="tabular shrink-0 text-sm font-bold">{percent ? `${current}%` : `${current} / ${total} ${unit}`}</span>
      </div>
      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm text-ink-2">
        <span>
          Due {fmtDayMonthYear(m.due)} ·{" "}
          <b className={reached || daysLeft >= 0 ? "font-bold text-ink" : "font-bold text-bad"}>
            {reached ? "reached" : daysLeft > 0 ? `${plural(daysLeft, "day")} left` : daysLeft === 0 ? "today" : `${plural(-daysLeft, "day")} late`}
          </b>
        </span>
        {!reached && daysLeft > 0 && <span className="text-muted">{pace(total - current, daysLeft, percent ? "points" : unit)}</span>}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-4">
        {reached ? (
          <span className="inline-flex h-8 items-center gap-1.5 rr-9 bg-good-soft px-3 text-sm font-semibold text-good">
            <Check size={14} strokeWidth={2.6} aria-hidden /> Reached
          </span>
        ) : (
          <Button size="sm" icon={Plus} aria-label={`Add ${step}${percent ? "%" : ""} to ${m.title}`} onClick={() => store.stepTarget("milestones", m.id, 1)}>
            {step}
            {percent && "%"}
          </Button>
        )}
        <IconButton icon={Minus} look="small" size={32} label={`Take ${step}${percent ? "%" : ""} off ${m.title}`} disabled={current <= 0} onClick={() => store.stepTarget("milestones", m.id, -1)} />
        <Button size="sm" variant="ghost" icon={Trash2} className="ml-auto" aria-label={`Remove ${m.title}`} onClick={() => toast("Milestone removed", store.remove("milestones", m.id))}>
          Remove
        </Button>
      </div>
    </li>
  );
}

/** What is needed to make it: "≈ 2 points a week", or a month when a week would be too little to say. */
function pace(left: number, days: number, unit: string) {
  const perWeek = left / Math.max(1, days / 7);
  const [n, period] = perWeek >= 1 ? [perWeek, "week"] : [left / Math.max(1, days / 30.4), "month"];
  const rounded = n >= 10 ? Math.round(n) : Math.round(n * 2) / 2 || 0.5;
  return `≈ ${rounded} ${rounded === 1 ? unit.replace(/s$/, "") : unit} a ${period}`;
}
