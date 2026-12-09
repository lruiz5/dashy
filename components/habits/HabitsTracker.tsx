"use client";

import { CalendarCheck, Flame, SquareCheckBig, Trash2, TrendingUp } from "lucide-react";
import { ComposeButton } from "@/components/shell/ComposeButton";
import { useToast } from "@/components/shell/toast";
import { HabitRow } from "@/components/today/TodayCards";
import { IconButton } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { KpiCard } from "@/components/ui/KpiCard";
import { useData, useNow, useStore } from "@/lib/data-store";
import { WEEKDAYS, addDays, range, weekday } from "@/lib/dates";
import { avg, currentRun, habitsOn, keepRate } from "@/lib/selectors";
import { cn, plural } from "@/lib/utils";
import { HabitIcon } from "./HabitIcon";
import { NoHabits } from "./NoHabits";

export function HabitsTracker() {
  const { habits } = useData();
  const store = useStore();
  const toast = useToast();
  const today = useNow().date;
  if (habits.length === 0) return <NoHabits />;

  const { kept, total } = habitsOn(habits, 0);
  const longest = habits.reduce((a, b) => (currentRun(b) > currentRun(a) ? b : a));
  const week = Math.round(avg(habits.map((h) => keepRate(h, 7))));
  const days = range(addDays(today, -13), 14);

  return (
    <div className="flex flex-col gap-[var(--gap)]">
      <div className="grid grid-cols-1 gap-[var(--gap)] tab:grid-cols-3">
        <KpiCard index={1} icon={CalendarCheck} label="Today" value={`${kept} of ${total}`} hint="ticked so far" />
        <KpiCard index={2} icon={Flame} label="Longest run now" value={plural(currentRun(longest), "day")} hint={longest.name} />
        <KpiCard index={3} icon={TrendingUp} label="Last 7 days" value={`${week}%`} hint="of habits kept" />
      </div>

      <Card index={4}>
        <CardHeader
          title="Last two weeks"
          icon={SquareCheckBig}
          action={
            <ComposeButton size="sm" request={{ kind: "habit" }}>
              New habit
            </ComposeButton>
          }
        />
        <div className="scroll-thin -mx-1 overflow-x-auto px-1">
          <div role="group" aria-label="Habits, last 14 days" className="grid grid-cols-[minmax(84px,1fr)_repeat(7,minmax(0,34px))] items-center gap-x-1 tab:min-w-[560px] tab:grid-cols-[minmax(96px,140px)_repeat(14,minmax(0,1fr))]">
            <span aria-hidden />
            {days.map((d, i) => (
              <span
                key={d}
                aria-hidden
                className={cn("pb-2 text-center text-2xs font-bold", d === today ? "text-accent-text" : "text-muted", i < days.length - 7 && "max-tab:hidden")}
              >
                {WEEKDAYS[weekday(d)][0]}
              </span>
            ))}
            {habits.map((h) => (
              <HabitRow key={h.id} habit={h} days={14} mobileDays={7} today={today} onToggle={(daysAgo) => store.toggleHabit(h.id, daysAgo)} />
            ))}
          </div>
        </div>
        <p className="mt-3 text-xs font-semibold text-muted">Forgot a day? Tap its dot to change it.</p>
      </Card>

      <Card index={5}>
        <CardHeader title="How each one is going" icon={TrendingUp} />
        <ul className="grid grid-cols-1 gap-2 lap:grid-cols-2">
          {habits.map((h) => (
            <li key={h.id} className="flex items-center gap-3 rr-12 bg-well py-2.5 pr-2 pl-3 well-ring">
              <span className="grid size-10 shrink-0 place-items-center rr-10 bg-accent-soft text-accent-text">
                <HabitIcon icon={h.icon} size={18} />
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate text-base font-semibold">{h.name}</div>
                <div className="truncate text-xs text-muted">{h.cue}</div>
              </div>
              <div className="text-right leading-tight">
                <div className="tabular text-lg font-bold">{currentRun(h)}</div>
                <div className="text-2xs font-semibold text-muted">day run</div>
              </div>
              <div className="w-12 text-right leading-tight">
                <div className="tabular text-lg font-bold">{keepRate(h, 30)}%</div>
                <div className="text-2xs font-semibold text-muted">30 days</div>
              </div>
              <IconButton icon={Trash2} look="plain" label={`Stop tracking ${h.name}`} onClick={() => toast(`Stopped tracking “${h.name}”`, store.remove("habits", h.id))} />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
