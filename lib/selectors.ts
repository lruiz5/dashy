/**
 * Pure, framework-free derivations over domain data. Safe on server or client.
 */
import { addDays, range, timeToMin } from "./dates";
import type { AreaId, DateKey, DayMetrics, FocusSession, Goal, GoalTarget, Habit, MoodDay, PlanBlock, SleepNight } from "./types";

export function sum(xs: number[]) {
  return xs.reduce((a, b) => a + b, 0);
}

export function avg(xs: number[]) {
  return xs.length ? sum(xs) / xs.length : 0;
}

/** Percentage change, rounded; null when there is no baseline. */
export function pctChange(curr: number, prev: number): number | null {
  if (!prev) return null;
  return Math.round(((curr - prev) / prev) * 100);
}

/* ---- Habits -------------------------------------------------------------------- */

/** Whether the habit was kept `daysAgo` days ago; undefined = before the habit was added. */
export function keptOn(h: Habit, daysAgo: number): boolean | undefined {
  return h.history[h.history.length - 1 - daysAgo];
}

/** Consecutive kept days ending today (or yesterday while today is still open). */
export function currentRun(h: Habit): number {
  let ago = keptOn(h, 0) ? 0 : 1;
  let n = 0;
  while (keptOn(h, ago)) {
    n++;
    ago++;
  }
  return n;
}

export function bestRun(h: Habit): number {
  let best = h.bestRun;
  let run = 0;
  for (const kept of h.history) {
    run = kept ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

/** Share of the last `days` days kept (0–100), counting from the day the habit was added. */
export function keepRate(h: Habit, days = 30): number {
  const slice = h.history.slice(-days);
  return slice.length ? Math.round((slice.filter(Boolean).length / slice.length) * 100) : 0;
}

/** The last `n` days with whether the habit was kept, oldest first. */
export function recentDays(h: Habit, today: DateKey, n: number) {
  return range(addDays(today, -(n - 1)), n).map((date, i) => ({ date, kept: keptOn(h, n - 1 - i) ?? false }));
}

/** How many habits were kept `daysAgo` days ago, out of the ones that existed then. */
export function habitsOn(habits: Habit[], daysAgo: number) {
  const then = habits.filter((h) => keptOn(h, daysAgo) !== undefined);
  return { kept: then.filter((h) => keptOn(h, daysAgo)).length, total: then.length };
}

/* ---- Goals --------------------------------------------------------------------- */

export const targetRatio = (t: GoalTarget) => Math.min(1, t.total > 0 ? t.current / t.total : 0);

/** 0..1. Countable goals count partly. */
export function goalProgress(g: Goal): number {
  if (g.done) return 1;
  return g.target ? targetRatio(g.target) : 0;
}

/** Average progress over the list, 0-100. */
export function goalsPercent(goals: Goal[]): number {
  return Math.round(avg(goals.map(goalProgress)) * 100);
}

export function goalsByArea(goals: Goal[]): { area: AreaId; pct: number }[] {
  const areas = [...new Set(goals.map((g) => g.area))];
  return areas.map((area) => ({ area, pct: goalsPercent(goals.filter((g) => g.area === area)) }));
}

/* ---- Plan ---------------------------------------------------------------------- */

export const blockMinutes = (b: PlanBlock) => timeToMin(b.end) - timeToMin(b.start);

/** Blocks on one day, earliest first. */
export function blocksOn(plan: PlanBlock[], date: DateKey): PlanBlock[] {
  return plan.filter((b) => b.date === date).sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));
}

/* ---- Focus --------------------------------------------------------------------- */

export function focusByDay(sessions: FocusSession[]) {
  const map = new Map<DateKey, number>();
  for (const s of sessions) map.set(s.date, (map.get(s.date) ?? 0) + s.minutes);
  return map;
}

export function focusByArea(sessions: FocusSession[]) {
  const map = new Map<AreaId, number>();
  for (const s of sessions) map.set(s.area, (map.get(s.area) ?? 0) + s.minutes);
  return map;
}

/* ---- Days ---------------------------------------------------------------------- */

/** Entries dated within the last `days` days, today included. */
export function lastDays<T extends SleepNight | MoodDay>(list: T[], today: DateKey, days: number): T[] {
  const from = addDays(today, -(days - 1));
  return list.filter((x) => x.date >= from && x.date <= today);
}

/** Day metrics for `count` days ending today. */
export function dayMetrics(today: DateKey, count: number, sessions: FocusSession[], habits: Habit[], sleep: SleepNight[]): DayMetrics[] {
  const focus = focusByDay(sessions);
  const sleepMap = new Map(sleep.map((n) => [n.date, n.hours]));
  return range(addDays(today, -(count - 1)), count).map((date, i) => {
    const { kept, total } = habitsOn(habits, count - 1 - i);
    return {
      date,
      focusMin: focus.get(date) ?? 0,
      habitsKeptPct: total ? Math.round((kept / total) * 100) : 0,
      sleepH: sleepMap.get(date) ?? 0,
    };
  });
}
