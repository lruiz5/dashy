"use client";

import {
  ArrowRight,
  Check,
  CloudFog,
  Droplet,
  Ellipsis,
  GlassWater,
  Minus,
  Mountain,
  Pause,
  Play,
  Plus,
  Shuffle,
  Sunrise,
  Thermometer,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ComposePlus } from "@/components/shell/ComposeButton";
import { MODE_LABEL, useTimer, type TimerMode } from "@/components/shell/timer";
import { Button, IconButton } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Checkbox, Chip } from "@/components/ui/Controls";
import { MonthCalendar } from "@/components/ui/MonthCalendar";
import { MenuLabel, PopoverPanel, usePopover } from "@/components/ui/Popover";
import { ProgressBar, Ring } from "@/components/ui/Progress";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { todaysGlasses, useData, useNow, useStore } from "@/lib/data-store";
import { WEEKDAYS, addDays, fmtTimer, greetingFor, parseKey, range, timeToMin, weekday } from "@/lib/dates";
import { blocksOn, goalsPercent, habitsOn, recentDays } from "@/lib/selectors";
import type { DateKey, Habit, Quote, Weather } from "@/lib/types";
import { areaColor, clamp, cn, firstNameOf } from "@/lib/utils";

/* ---- Greeting / weather ------------------------------------------------------------ */
export function GreetingCard({ weather, index }: { weather: Weather; index: number }) {
  const [pop, popRef] = usePopover();
  const { user } = useData();
  const now = useNow();
  const toSunrise = timeToMin(weather.sunrise) - timeToMin(now.time);
  return (
    <Card area="greet" index={index} className="justify-between gap-4">
      <div ref={popRef} className="absolute top-3.5 right-3.5">
        <IconButton icon={Ellipsis} label="Weather options" look="plain" onClick={pop.toggle} aria-expanded={pop.open} />
        <PopoverPanel open={pop.open} label="Weather options" className="w-56">
          <MenuLabel>{weather.city} today</MenuLabel>
          <p className="flex h-9 items-center gap-2.5 px-2.5 text-md font-semibold text-ink-2">
            <Thermometer size={15} className="text-muted" aria-hidden />
            High {weather.highF}° · Low {weather.lowF}°
          </p>
          <p className="flex h-9 items-center gap-2.5 px-2.5 text-md font-semibold text-ink-2">
            <Sunrise size={15} className="text-muted" aria-hidden />
            Sunrise at {weather.sunrise}
          </p>
        </PopoverPanel>
      </div>
      <div className="pt-6 tab:pt-8">
        <h2 className="font-heading text-3xl font-semibold tracking-[-0.015em]">{greetingFor(now.time)}</h2>
        <p className="mt-0.5 text-md text-muted">Nice to see you, {firstNameOf(user.name)}.</p>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rr-11 bg-well text-warn well-ring">
            <CloudFog size={19} aria-hidden />
          </span>
          <div className="leading-tight">
            <div className="text-md font-bold">{weather.tempF}°F</div>
            <div className="text-xs text-muted">
              {weather.condition} · {weather.city}
            </div>
          </div>
        </div>
        {toSunrise > 0 && (
          <p className="ml-auto text-sm text-ink-2">
            Sunrise in <b className="font-bold text-ink">{toSunrise} min</b>
          </p>
        )}
      </div>
    </Card>
  );
}

/* ---- Quote ------------------------------------------------------------------------- */
export function QuoteCard({ quotes, index }: { quotes: Quote[]; index: number }) {
  const [i, setI] = useState(0);
  const q = quotes[i % quotes.length];
  return (
    <Card area="quote" index={index} className="gap-3">
      <svg width="26" height="20" viewBox="0 0 26 20" className="text-accent-text" aria-hidden>
        <path
          fill="currentColor"
          d="M0 20V12.4C0 5.6 3.2 1.5 9.6 0l1.3 2.6C7.4 3.8 5.7 6 5.5 9.2H10V20H0Zm15 0V12.4C15 5.6 18.2 1.5 24.6 0l1.3 2.6c-3.5 1.2-5.2 3.4-5.4 6.6H25V20H15Z"
        />
      </svg>
      <figure key={i} className="flex flex-1 flex-col">
        <blockquote className="text-3xl leading-snug font-semibold tracking-[-0.01em]">
          {q.text.split(" ").map((w, k) => (
            <span key={k} className="word-in" style={{ "--w": k } as React.CSSProperties}>
              {w}&nbsp;
            </span>
          ))}
        </blockquote>
        <figcaption className="mt-3 text-md font-semibold text-muted">— {q.author}</figcaption>
      </figure>
      <button
        type="button"
        onClick={() => setI((n) => n + 1)}
        className="mt-auto inline-flex w-fit items-center gap-1.5 rr-8 text-sm font-semibold text-accent-text hover:underline"
      >
        <Shuffle size={14} aria-hidden /> Another one
      </button>
    </Card>
  );
}

/* ---- Month calendar ----------------------------------------------------------------- */
export function CalendarCard({ index }: { index: number }) {
  const { events } = useData();
  const today = useNow().date;
  const { y, m } = parseKey(today);
  const [view, setView] = useState({ y, m });
  const router = useRouter();
  const byDate = new Map<DateKey, string[]>();
  for (const e of events) byDate.set(e.date, [...(byDate.get(e.date) ?? []), areaColor(e.area)]);
  return (
    <Card area="cal" index={index}>
      <MonthCalendar
        year={view.y}
        month={view.m}
        onMonthChange={(yy, mm) => setView({ y: yy, m: mm })}
        today={today}
        dots={(dk) => byDate.get(dk) ?? []}
        onSelect={(dk) => router.push(`/planner/day#${dk}`)}
        className="flex-1"
      />
      <Link href="/planner/day" className="mt-2 inline-flex items-center gap-1 self-end text-sm font-semibold text-accent-text hover:underline">
        Open the planner <ArrowRight size={14} aria-hidden />
      </Link>
    </Card>
  );
}

/* ---- Daily goals -------------------------------------------------------------------- */
const GOALS_SHOWN = 5;

export function DailyGoalsCard({ index }: { index: number }) {
  const store = useStore();
  const goals = useData().goals.filter((g) => g.kind === "daily");
  const pct = goalsPercent(goals);
  return (
    <Card area="goals" index={index}>
      <CardHeader
        title="Daily goals"
        action={<ComposePlus request={{ kind: "goal" }} label="Add a goal" />}
      />
      <ul className="flex flex-col">
        {goals.slice(0, GOALS_SHOWN).map((g) => (
          <li key={g.id} className="flex h-[38px] items-center gap-3 border-b border-line last:border-b-0">
            <Checkbox checked={g.done} onChange={(done) => store.patch("goals", g.id, { done })} label={g.title} />
            <span className={cn("min-w-0 flex-1 truncate text-base font-semibold", g.done && "text-muted line-through")}>{g.title}</span>
            {g.target && !g.done ? (
              <span className="flex items-center gap-2">
                <span className="tabular text-sm font-semibold text-ink-2">
                  {g.target.current} / {g.target.total}
                </span>
                <button
                  type="button"
                  aria-label={`Add ${g.target.step ?? 1} to ${g.title}`}
                  onClick={() => store.stepTarget("goals", g.id, 1)}
                  className="grid size-6 place-items-center rr-7 bg-well well-ring hover:bg-well-strong"
                >
                  <Plus size={13} aria-hidden />
                </button>
              </span>
            ) : g.done ? (
              <Check size={15} className="mr-1 text-muted" aria-hidden />
            ) : (
              <Minus size={15} className="mr-1 text-muted" aria-hidden />
            )}
          </li>
        ))}
      </ul>
      {goals.length === 0 && <p className="py-6 text-center text-md text-muted">Nothing on the list yet.</p>}
      {goals.length > GOALS_SHOWN && (
        <Link href="/goals/daily" className="mt-1.5 w-fit text-sm font-semibold text-accent-text hover:underline">
          {goals.length - GOALS_SHOWN} more
        </Link>
      )}
      <div className="mt-auto pt-4">
        <div className="mb-2 flex items-center justify-between text-md font-semibold">
          <span className="text-ink-2">Progress</span>
          <span className="tabular">{pct}%</span>
        </div>
        <ProgressBar value={pct / 100} label="Daily goal progress" />
      </div>
    </Card>
  );
}

/* ---- Focus session ------------------------------------------------------------------ */
export function FocusCard({ index }: { index: number }) {
  const t = useTimer();
  const modes: TimerMode[] = ["focus", "short", "long"];
  return (
    <Card area="focus" index={index} className="items-center">
      <CardHeader
        title="Focus session"
        className="w-full"
        action={
          <Link href="/focus/timer" aria-label="Open focus" className="grid size-7 place-items-center rr-8 text-ink-2 hover:bg-hover hover:text-ink">
            <ArrowRight size={16} aria-hidden />
          </Link>
        }
      />
      <Ring value={t.secondsLeft / t.totalSeconds} size={140} stroke={6} label={`${fmtTimer(t.secondsLeft)} left`}>
        <div className="tabular font-heading text-5xl leading-none font-semibold tracking-[-0.02em]">{fmtTimer(t.secondsLeft)}</div>
        <div className="mt-1.5 text-xs font-semibold text-ink-2">{t.mode === "focus" ? "Focus time" : "Break"}</div>
      </Ring>
      <Button
        variant={t.running ? "secondary" : "primary"}
        size="lg"
        pill
        icon={t.running ? Pause : Play}
        onClick={t.toggle}
        className="mt-4 w-[120px]"
      >
        {t.running ? "Pause" : "Start"}
      </Button>
      <div className="mt-4 flex flex-wrap justify-center gap-1.5">
        {modes.map((m) => (
          <Chip key={m} pill active={t.mode === m} onClick={() => t.setMode(m)}>
            {MODE_LABEL[m]}
          </Chip>
        ))}
      </div>
    </Card>
  );
}

/* ---- Habit tracker (last 7 days) ------------------------------------------------------ */
export function HabitTrackerCard({ index }: { index: number }) {
  const { habits } = useData();
  const store = useStore();
  const today = useNow().date;
  const days = range(addDays(today, -6), 7);
  const { kept, total } = habitsOn(habits, 0);
  return (
    <Card area="habit" index={index}>
      <CardHeader title="Habit tracker" action={<span className="text-sm font-semibold text-ink-2">{kept} of {total} today</span>} />
      <div role="group" aria-label="Habits, last 7 days" className="grid grid-cols-[minmax(76px,96px)_repeat(7,minmax(0,1fr))] items-center gap-x-1">
        <span aria-hidden />
        {days.map((d) => (
          <span
            key={d}
            aria-hidden
            className={cn("pb-2 text-center text-2xs font-bold", d === today ? "text-accent-text" : "text-muted")}
            title={WEEKDAYS[weekday(d)]}
          >
            {WEEKDAYS[weekday(d)][0]}
          </span>
        ))}
        {habits.map((h) => (
          <HabitRow key={h.id} habit={h} days={7} today={today} onToggle={(daysAgo) => store.toggleHabit(h.id, daysAgo)} />
        ))}
      </div>
    </Card>
  );
}

export function HabitRow({
  habit: h,
  days,
  mobileDays,
  today,
  onToggle,
}: {
  habit: Habit;
  days: number;
  /** Show only the most recent N days below the tablet breakpoint. */
  mobileDays?: number;
  today: DateKey;
  onToggle: (daysAgo: number) => void;
}) {
  const recent = recentDays(h, today, days);
  return (
    <>
      <span className="truncate py-2 text-md font-semibold text-ink-2" title={h.name}>
        {h.name}
      </span>
      {recent.map((d, i) => {
        const isToday = d.date === today;
        const off = days - 1 - i;
        return (
          <button
            key={d.date}
            type="button"
            aria-pressed={d.kept}
            aria-label={`${h.name}, ${d.date}${isToday ? " (today)" : ""}: ${d.kept ? "kept" : "not kept"}`}
            onClick={() => onToggle(off)}
            className={cn("group grid h-9 place-items-center", mobileDays !== undefined && off >= mobileDays && "max-tab:hidden")}
          >
            <span
              className={cn(
                "block rounded-full transition-all duration-200 group-hover:scale-110",
                d.kept ? "bg-accent" : "shadow-[inset_0_0_0_1.6px_var(--line-strong)]",
                isToday ? "size-[19px]" : "size-[17px]",
                isToday && d.kept && "shadow-[0_0_0_3px_var(--accent-soft)]",
                isToday && !d.kept && "shadow-[inset_0_0_0_1.8px_var(--accent)]",
              )}
            />
          </button>
        );
      })}
    </>
  );
}

/* ---- Water reminder ------------------------------------------------------------------ */
export function WaterCard({ index }: { index: number }) {
  const data = useData();
  const store = useStore();
  const now = useNow();
  const { water, reminders } = data;
  const glasses = todaysGlasses(data, now);
  const nextIn = Math.max(0, timeToMin(water.lastAt) + reminders.waterEveryMin - timeToMin(now.time));
  return (
    <Card area="water" index={index}>
      <CardHeader
        title="Health reminder"
        action={
          <Link href="/wellness/water" aria-label="Open water" className="grid size-7 place-items-center rr-8 text-ink-2 hover:bg-hover hover:text-ink">
            <ArrowRight size={16} aria-hidden />
          </Link>
        }
      />
      <div className="flex items-center gap-3.5">
        <Ring value={glasses / water.goal} size={56} stroke={5} color="var(--water)">
          <Droplet size={17} className="text-water" aria-hidden />
        </Ring>
        <div className="leading-tight">
          <div className="text-lg font-semibold">Water intake</div>
          <div className="mt-0.5 text-xs font-semibold text-muted">
            {glasses} / {water.goal} glasses
          </div>
        </div>
      </div>
      <WaterGlasses glasses={glasses} goal={water.goal} onChange={store.setWater} className="mt-5 grid-cols-8 gap-1" />
      <p className="mt-4 rr-10 bg-well py-2.5 text-center text-sm text-ink-2 well-ring">
        {glasses >= water.goal ? (
          "Goal met. Nicely done."
        ) : reminders.water ? (
          <>
            Next reminder in <b className="font-bold text-ink">{nextIn} min</b>
          </>
        ) : (
          "Reminders are off."
        )}
      </p>
    </Card>
  );
}

interface WaterGlassesProps {
  glasses: number;
  goal: number;
  onChange: (glasses: number) => void;
  size?: "sm" | "lg";
  className?: string;
}

/** One button per glass. Pressing the last full one empties it again. */
export function WaterGlasses({ glasses, goal, onChange, size = "sm", className }: WaterGlassesProps) {
  return (
    <div role="group" aria-label="Glasses today" className={cn("grid", className)}>
      {Array.from({ length: Math.max(goal, glasses) }, (_, i) => {
        const full = i < glasses;
        return (
          <button
            key={i}
            type="button"
            aria-label={`${i + 1} glass${i ? "es" : ""}`}
            aria-pressed={full}
            onClick={() => onChange(i === glasses - 1 ? i : i + 1)}
            className={cn("grid place-items-center transition-colors", size === "lg" ? "h-[72px] rr-12 bg-well well-ring hover:bg-well-strong" : "h-9 rr-8 hover:bg-hover")}
          >
            <GlassWater
              size={size === "lg" ? 32 : 20}
              strokeWidth={1.7}
              className={full ? "text-water" : "text-muted opacity-60"}
              fill={full ? "currentColor" : "none"}
              fillOpacity={full ? 0.35 : 0}
              aria-hidden
            />
          </button>
        );
      })}
    </div>
  );
}

/* ---- Today's plan ---------------------------------------------------------------------- */
export function PlanCard({ index }: { index: number }) {
  const now = useNow();
  const plan = blocksOn(useData().plan, now.date);
  const currentId = plan.find((b) => b.start <= now.time && now.time < b.end)?.id;
  return (
    <Card area="plan" index={index}>
      <CardHeader title="Today’s plan" action={<ComposePlus request={{ kind: "block", date: now.date }} label="Plan a block" />} />
      {plan.length === 0 && <p className="py-8 text-center text-md text-muted">An open day. Plan a block, or don’t.</p>}
      <ol className="relative flex flex-col">
        {plan.length > 1 && <span className="absolute top-3 bottom-3 left-[67px] w-px bg-line-strong" aria-hidden />}
        {plan.map((b) => {
          const current = b.id === currentId;
          return (
            <li key={b.id} className="relative grid h-9 grid-cols-[56px_24px_minmax(0,1fr)_auto] items-center gap-x-1.5">
              <time className={cn("tabular text-sm font-semibold", current ? "text-accent-text" : "text-muted")}>{b.start}</time>
              <span className="grid place-items-center" aria-hidden>
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: areaColor(b.area), boxShadow: `0 0 0 3px color-mix(in srgb, ${areaColor(b.area)} 22%, transparent)` }}
                />
              </span>
              <span className={cn("truncate text-base font-semibold", b.done && "text-muted line-through")}>{b.title}</span>
              {current && <StatusBadge tone="solid">Now</StatusBadge>}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

/* ---- Footer strip ------------------------------------------------------------------------ */
/** The line fills from the wake time to the bed time in Settings > Profile. */
export function DayStrip({ index }: { index: number }) {
  const { user } = useData();
  const now = timeToMin(useNow().time);
  const wake = timeToMin(user.wake);
  // A bed time after midnight belongs to the next day.
  const bed = timeToMin(user.bed) + (user.bed <= user.wake ? 24 * 60 : 0);
  const passed = clamp((now - wake) / (bed - wake), 0, 1);
  return (
    <div className="glass rise-in mt-[var(--gap)] flex flex-wrap items-center gap-x-4 gap-y-2 rounded-card px-5 py-3" style={{ "--i": index } as React.CSSProperties}>
      <Mountain size={17} className="text-accent-text" aria-hidden />
      <span className="text-base font-semibold text-ink-2">One good day at a time</span>
      <span className="order-last min-w-[120px] flex-1 tab:order-none">
        <ProgressBar value={passed} height={3} label="How much of your waking day has passed" />
      </span>
      <span className="text-base font-semibold text-ink-2">adds up to a good year.</span>
    </div>
  );
}
