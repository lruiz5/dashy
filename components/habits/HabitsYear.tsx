"use client";

import { CalendarRange, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/Progress";
import { useData, useNow } from "@/lib/data-store";
import { addDays, daysBetween, fmtDayMonth, fmtShort, startOfWeek } from "@/lib/dates";
import { habitsOn, keepRate } from "@/lib/selectors";
import type { DateKey, Habit } from "@/lib/types";
import { cn, plural } from "@/lib/utils";
import { HabitIcon } from "./HabitIcon";
import { NoHabits } from "./NoHabits";

const WEEKS = 12;
const ROW_LABELS = ["Mon", "", "Wed", "", "Fri", "", "Sun"];

/** 0 → empty well, then 4 accent intensities. */
function cellStyle(ratio: number) {
  if (ratio <= 0) return { background: "var(--well-strong)" };
  const mix = ratio < 0.34 ? 28 : ratio < 0.6 ? 50 : ratio < 1 ? 74 : 100;
  return { background: `color-mix(in srgb, var(--accent) ${mix}%, var(--well-strong))` };
}

export function HabitsYear() {
  const { habits } = useData();
  const today = useNow().date;
  const [hover, setHover] = useState<DateKey | null>(null);
  if (habits.length === 0) return <NoHabits />;
  const firstMonday = addDays(startOfWeek(today), -(WEEKS - 1) * 7);

  const cells = Array.from({ length: WEEKS * 7 }, (_, i) => {
    const week = Math.floor(i / 7);
    const dow = i % 7;
    const date = addDays(firstMonday, week * 7 + dow);
    return { date, week, dow, future: date > today, ...habitsOn(habits, daysBetween(date, today)) };
  });
  const perfect = cells.filter((c) => !c.future && c.total > 0 && c.kept === c.total).length;
  const hovered = hover ? cells.find((c) => c.date === hover) : null;
  const rate12 = (h: Habit) => keepRate(h, daysBetween(firstMonday, today) + 1);

  return (
    <div className="flex flex-col gap-[var(--gap)]">
      <Card index={1}>
        <CardHeader title="Twelve weeks" icon={CalendarRange} className="mb-1" />
        <p className="mb-4 text-xs font-semibold text-muted">
          The stronger the colour, the more habits you kept that day. {plural(perfect, "day")} with all of them since {fmtDayMonth(firstMonday)}.
        </p>
        <div className="scroll-thin overflow-x-auto pb-1">
          <div className="grid w-max grid-flow-col grid-rows-7 gap-[3px]" style={{ gridTemplateColumns: `36px repeat(${WEEKS}, 24px)` }} role="group" aria-label="Habits kept per day, last twelve weeks">
            {ROW_LABELS.map((l, r) => (
              <span key={`l${r}`} className="flex h-6 items-center text-2xs font-bold text-muted" style={{ gridColumn: 1, gridRow: r + 1 }} aria-hidden>
                {l}
              </span>
            ))}
            {cells.map((c) => (
              <button
                key={c.date}
                type="button"
                disabled={c.future}
                onMouseEnter={() => setHover(c.date)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(c.date)}
                onBlur={() => setHover(null)}
                aria-label={`${fmtShort(c.date)}: ${c.kept} of ${c.total} habits kept`}
                className={cn(
                  "size-6 rr-5 transition-transform",
                  c.future ? "invisible" : "hover:scale-110",
                  c.date === today && "shadow-[0_0_0_2px_var(--ink)]",
                  hover === c.date && "shadow-[0_0_0_2px_var(--ink)]",
                )}
                style={{ gridColumn: c.week + 2, gridRow: c.dow + 1, ...cellStyle(c.total ? c.kept / c.total : 0) }}
              />
            ))}
          </div>
        </div>
        <p className="mt-3 h-5 pl-9 text-sm font-semibold text-ink-2" aria-live="polite">
          {hovered ? `${fmtShort(hovered.date)} · ${hovered.kept} of ${hovered.total} habits kept` : "Hover over a day for the count."}
        </p>
      </Card>

      <Card index={2}>
        <CardHeader title="Rate over twelve weeks" icon={TrendingUp} />
        <ul className="flex flex-col">
          {habits.map((h) => (
            <li key={h.id} className="grid h-11 grid-cols-[20px_minmax(110px,180px)_minmax(0,1fr)_48px] items-center gap-3 border-b border-line last:border-b-0">
              <HabitIcon icon={h.icon} className="text-ink-2" />
              <span className="truncate text-md font-semibold">{h.name}</span>
              <ProgressBar value={rate12(h) / 100} label={`${h.name} twelve-week rate`} />
              <span className="tabular text-right text-md font-bold">{rate12(h)}%</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
