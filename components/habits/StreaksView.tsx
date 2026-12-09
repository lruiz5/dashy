"use client";

import { Flame } from "lucide-react";
import { useState } from "react";
import { Segmented } from "@/components/ui/Controls";
import { useData, useNow } from "@/lib/data-store";
import { fmtShort } from "@/lib/dates";
import { bestRun, currentRun, keepRate, recentDays } from "@/lib/selectors";
import type { Habit } from "@/lib/types";
import { cn, plural } from "@/lib/utils";
import { HabitIcon } from "./HabitIcon";
import { NoHabits } from "./NoHabits";

type Sort = "current" | "best" | "name";

const SORTS: Record<Sort, (a: Habit, b: Habit) => number> = {
  current: (a, b) => currentRun(b) - currentRun(a),
  best: (a, b) => bestRun(b) - bestRun(a),
  name: (a, b) => a.name.localeCompare(b.name),
};

/** Runs of a week or more get a lit flame. */
const LIT = 7;

export function StreaksView() {
  const { habits } = useData();
  const today = useNow().date;
  const [sort, setSort] = useState<Sort>("current");
  if (habits.length === 0) return <NoHabits />;

  return (
    <>
      <div className="glass rise-in mb-[var(--gap)] flex rounded-card px-3 py-2.5" style={{ "--i": 1 } as React.CSSProperties}>
        <Segmented
          label="Sort habits by"
          value={sort}
          onChange={setSort}
          options={[
            { value: "current", label: "Current run" },
            { value: "best", label: "Best run" },
            { value: "name", label: "Name" },
          ]}
        />
      </div>
      <ul className="grid grid-cols-1 gap-[var(--gap)] tab:grid-cols-2 lap:grid-cols-3 desk:grid-cols-4">
        {[...habits].sort(SORTS[sort]).map((h, i) => {
          const run = currentRun(h);
          const days = recentDays(h, today, 28);
          return (
            <li key={h.id} className="glass card rise-in flex min-w-0 flex-col" style={{ "--i": 2 + i } as React.CSSProperties}>
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rr-10 bg-accent-soft text-accent-text">
                  <HabitIcon icon={h.icon} size={18} />
                </span>
                <h2 className="min-w-0 text-lg leading-tight font-semibold">{h.name}</h2>
              </div>
              <p className="mt-3 flex items-baseline gap-2">
                <Flame size={20} className={cn("self-center", run >= LIT ? "text-warn" : "text-muted")} aria-hidden />
                <span className="tabular font-heading text-[calc(46px*var(--text-scale))] leading-none font-semibold tracking-[-0.02em]">{run}</span>
                <span className="text-md font-semibold text-ink-2">{run === 1 ? "day" : "days"}</span>
              </p>
              <p className="mt-2.5 mb-3 text-sm text-ink-2">
                Best run {plural(bestRun(h), "day")} · {keepRate(h, 30)}% of the last {Math.min(30, h.history.length) === 1 ? "day" : `${Math.min(30, h.history.length)} days`}
              </p>
              <div
                role="img"
                aria-label={`Last four weeks: kept on ${days.filter((d) => d.kept).length} of 28 days`}
                className="mt-auto grid grid-cols-14 gap-[5px]"
              >
                {days.map((d) => (
                  <span
                    key={d.date}
                    title={`${fmtShort(d.date)}: ${d.kept ? "kept" : "not kept"}`}
                    className={cn("aspect-square w-full max-w-[14px] rounded-full", d.kept ? "bg-accent" : "shadow-[inset_0_0_0_1.4px_var(--line-strong)]")}
                  />
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
