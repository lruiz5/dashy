"use client";

import { CalendarClock, ListTodo, Pause, Play, Repeat2, RotateCcw, SlidersHorizontal, Target, Timer } from "lucide-react";
import Link from "next/link";
import { MODE_LABEL, useTimer, type TimerMode } from "@/components/shell/timer";
import { Button, IconButton } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Chip, Stepper } from "@/components/ui/Controls";
import { KpiCard } from "@/components/ui/KpiCard";
import { Ring } from "@/components/ui/Progress";
import { useData, useNow } from "@/lib/data-store";
import { fmtMinutes, fmtTimer, startOfWeek } from "@/lib/dates";
import { blockMinutes, blocksOn, sum } from "@/lib/selectors";
import type { AreaId } from "@/lib/types";
import { AREAS, AREA_LABEL, areaColor, cn, plural } from "@/lib/utils";

const MODES: TimerMode[] = ["focus", "short", "long"];

export function FocusTimer() {
  const t = useTimer();
  const { sessions, plan } = useData();
  const now = useNow();
  const weekStart = startOfWeek(now.date);
  const weekMinutes = sum(sessions.filter((s) => s.date >= weekStart && s.date <= now.date).map((s) => s.minutes));
  const upNext = blocksOn(plan, now.date).find((b) => b.start > now.time);
  const round = Math.min(t.roundsBeforeLong, t.roundsInSet + (t.mode === "focus" ? 1 : 0));

  return (
    <div className="grid grid-cols-1 gap-[var(--gap)] lap:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <Card index={1} className="items-center">
        <CardHeader title="Pomodoro" icon={Timer} className="w-full" />
        <Ring value={t.secondsLeft / t.totalSeconds} size={296} mobileSize={240} stroke={10} className="mt-3" label={`${fmtTimer(t.secondsLeft)} left`}>
          <div className="tabular font-heading text-[calc(56px*var(--text-scale))] leading-none tab:text-[calc(68px*var(--text-scale))] font-semibold tracking-[-0.03em]">{fmtTimer(t.secondsLeft)}</div>
          <div className="mt-2 text-sm font-semibold text-ink-2">{t.mode === "focus" ? "Focus time" : MODE_LABEL[t.mode]}</div>
        </Ring>
        <div className="mt-6 flex items-center gap-3">
          <IconButton icon={RotateCcw} label="Reset the timer" onClick={t.reset} />
          <Button variant={t.running ? "secondary" : "primary"} pill size="lg" icon={t.running ? Pause : Play} onClick={t.toggle} className="h-11 w-[150px] text-lg">
            {t.running ? "Pause" : "Start"}
          </Button>
          <Link href="/goals/daily" aria-label="Today’s goals" title="Today’s goals" className="grid size-10 place-items-center rr-11 bg-well well-ring hover:bg-well-strong">
            <ListTodo size={18} aria-hidden />
          </Link>
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-1.5">
          {MODES.map((m) => (
            <Chip key={m} pill active={t.mode === m} onClick={() => t.setMode(m)}>
              {MODE_LABEL[m]}
            </Chip>
          ))}
        </div>
        <div className="mt-6 w-full max-w-[420px] pb-2">
          <label htmlFor="focus-task" className="mb-1.5 block text-sm font-semibold text-ink-2">
            What are you working on?
          </label>
          <div className="flex h-11 items-center gap-2.5 rr-12 bg-well px-3 well-ring focus-within:shadow-[inset_0_0_0_1.5px_var(--accent)]">
            <Target size={16} className="text-muted" aria-hidden />
            <input
              id="focus-task"
              value={t.task}
              onChange={(e) => t.setTask(e.target.value)}
              placeholder="Name the one thing"
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-faint"
            />
            <span className="size-2 shrink-0 rounded-full" style={{ background: areaColor(t.area) }} aria-hidden />
            <select
              value={t.area}
              onChange={(e) => t.setArea(e.target.value as AreaId)}
              aria-label="Area"
              className="-ml-1 h-full rr-8 bg-transparent text-sm font-semibold text-ink-2 outline-none focus-visible:outline-2 [&>option]:bg-solid"
            >
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {AREA_LABEL[a]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <div className="flex min-w-0 flex-col gap-[var(--gap)]">
        <div className="grid grid-cols-1 gap-[var(--gap)] tab:grid-cols-2">
          <KpiCard index={2} icon={Timer} label="Focus today" value={fmtMinutes(t.focusedTodayMin)} hint={`${plural(t.roundsToday, "round")} finished`} />
          <KpiCard index={3} icon={CalendarClock} label="This week" value={fmtMinutes(weekMinutes)} hint="since Monday" />
        </div>

        <Card index={4}>
          <CardHeader title="Rounds" icon={Repeat2} />
          <p className="text-md text-ink-2">
            Round {round} of {t.roundsBeforeLong}. The last one earns a long break.
          </p>
          <div className="mt-3 grid grid-cols-4 gap-2" aria-hidden>
            {Array.from({ length: t.roundsBeforeLong }, (_, i) => (
              <span key={i} className={cn("h-1.5 rounded-full", i < t.roundsInSet ? "bg-accent" : i === t.roundsInSet && t.mode === "focus" ? "bg-accent/50" : "bg-well-strong")} />
            ))}
          </div>
        </Card>

        <Card index={5}>
          <CardHeader title="Lengths" icon={SlidersHorizontal} />
          <ul className="flex flex-col">
            {MODES.map((m) => (
              <li key={m} className="flex h-11 items-center justify-between border-b border-line last:border-b-0">
                <span className="text-md font-semibold">{m === "focus" ? "Focus" : MODE_LABEL[m]}</span>
                <Stepper
                  label={`${MODE_LABEL[m]} length`}
                  value={`${t.lengths[m]} min`}
                  onDec={() => t.setLength(m, t.lengths[m] - (m === "focus" ? 5 : 1))}
                  onInc={() => t.setLength(m, t.lengths[m] + (m === "focus" ? 5 : 1))}
                  accentInc
                  boxed
                />
              </li>
            ))}
          </ul>
        </Card>

        <Card index={6}>
          <CardHeader title="Up next" icon={CalendarClock} />
          {upNext ? (
            <>
              <p className="text-lg font-semibold">{upNext.title}</p>
              <p className="text-sm text-muted">
                {upNext.start}–{upNext.end} · {blockMinutes(upNext)} min
              </p>
            </>
          ) : (
            <p className="text-md text-muted">Nothing else planned today.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
