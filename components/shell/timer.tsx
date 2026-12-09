"use client";

import { createContext, useContext, useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from "react";
import { newId, useData, useNow, useStore } from "@/lib/data-store";
import { minToTime, timeToMin } from "@/lib/dates";
import { playChime } from "@/lib/sound-engine";
import type { AreaId } from "@/lib/types";
import { clamp } from "@/lib/utils";
import { useToast } from "./toast";

/** One focus timer, shared by the sidebar, the Today card and the Focus page. */
export type TimerMode = "focus" | "short" | "long";

export const MODE_LABEL: Record<TimerMode, string> = {
  focus: "Pomodoro",
  short: "Short break",
  long: "Long break",
};

interface TimerState {
  mode: TimerMode;
  running: boolean;
  /** Seconds left and the length it started with; null = not started, so the full length from settings. */
  clock: { left: number; total: number } | null;
  task: string;
  area: AreaId;
}

interface TimerApi {
  mode: TimerMode;
  running: boolean;
  secondsLeft: number;
  totalSeconds: number;
  task: string;
  area: AreaId;
  /** Minutes per mode. */
  lengths: Record<TimerMode, number>;
  /** Focus rounds finished today, and how many of them belong to the current set. */
  roundsToday: number;
  roundsInSet: number;
  roundsBeforeLong: number;
  focusedTodayMin: number;
  toggle: () => void;
  reset: () => void;
  setMode: (m: TimerMode) => void;
  setTask: (t: string) => void;
  setArea: (a: AreaId) => void;
  setLength: (m: TimerMode, minutes: number) => void;
}

const TimerCtx = createContext<TimerApi | null>(null);
export function useTimer() {
  const ctx = useContext(TimerCtx);
  if (!ctx) throw new Error("useTimer must be used inside <AppProviders>");
  return ctx;
}

const LENGTH_KEY = { focus: "focusMin", short: "shortBreakMin", long: "longBreakMin" } as const;

export function TimerProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const store = useStore();
  const now = useNow();
  const { focus, sessions, reminders } = useData();
  const [state, setState] = useState<TimerState>({ mode: "focus", running: false, clock: null, task: "Client proposal", area: "work" });
  const endsAt = useRef(0);

  const { focusMin, shortBreakMin, longBreakMin, roundsBeforeLong } = focus;
  const today = sessions.filter((s) => s.date === now.date);
  const roundsToday = today.length;
  const focusedTodayMin = today.reduce((a, s) => a + s.minutes, 0);

  const finish = useEffectEvent(() => {
    let next: TimerMode = "focus";
    if (state.mode === "focus") {
      const minutes = Math.round((state.clock?.total ?? 0) / 60);
      // The demo clock stands still, so a round is dated as if it just ended now.
      store.addSession({
        id: newId("s"),
        title: state.task.trim() || "Focus",
        area: state.area,
        date: now.date,
        start: minToTime(Math.max(0, timeToMin(now.time) - minutes)),
        minutes,
      });
      next = (roundsToday + 1) % roundsBeforeLong === 0 ? "long" : "short";
    }
    setState((s) => ({ ...s, running: false, mode: next, clock: null }));
    if (reminders.focusEnd) {
      playChime();
      toast(next === "focus" ? "Break over. Ready when you are." : next === "long" ? "Round finished. Take a long break." : "Round finished. Take a short break.");
    }
  });

  // Tick while running. Time is read in effects and handlers only, never during render.
  useEffect(() => {
    if (!state.running) return;
    const id = window.setInterval(() => {
      const left = (endsAt.current - Date.now()) / 1000;
      if (left > 0) setState((s) => (s.clock ? { ...s, clock: { ...s.clock, left } } : s));
      else finish();
    }, 250);
    return () => window.clearInterval(id);
  }, [state.running]);

  const api = useMemo<TimerApi>(() => {
    const lengths = { focus: focusMin, short: shortBreakMin, long: longBreakMin };
    const full = lengths[state.mode] * 60;
    const clock = state.clock ?? { left: full, total: full };
    const inSet = roundsToday % roundsBeforeLong;
    return {
      mode: state.mode,
      running: state.running,
      secondsLeft: clock.left,
      totalSeconds: clock.total,
      task: state.task,
      area: state.area,
      lengths,
      roundsToday,
      // During the long break after the last round, the set is full rather than empty.
      roundsInSet: state.mode !== "focus" && roundsToday > 0 && inSet === 0 ? roundsBeforeLong : inSet,
      roundsBeforeLong,
      focusedTodayMin,
      toggle: () => {
        if (state.running) {
          setState((s) => ({ ...s, running: false }));
          return;
        }
        endsAt.current = Date.now() + clock.left * 1000;
        setState((s) => ({ ...s, running: true, clock }));
        toast(state.mode === "focus" ? `Focus on “${state.task.trim() || "your task"}”` : "Break started. Step away for a bit.");
      },
      reset: () => setState((s) => ({ ...s, running: false, clock: null })),
      setMode: (mode) => setState((s) => ({ ...s, mode, running: false, clock: null })),
      setTask: (task) => setState((s) => ({ ...s, task })),
      setArea: (area) => setState((s) => ({ ...s, area })),
      setLength: (mode, minutes) => {
        store.update((d) => ({ ...d, focus: { ...d.focus, [LENGTH_KEY[mode]]: clamp(minutes, mode === "focus" ? 5 : 1, 90) } }));
        // A paused round starts over with the new length; a running one finishes as it began.
        setState((s) => (s.mode === mode && !s.running ? { ...s, clock: null } : s));
      },
    };
  }, [state, toast, store, focusMin, shortBreakMin, longBreakMin, roundsBeforeLong, roundsToday, focusedTodayMin]);

  return <TimerCtx.Provider value={api}>{children}</TimerCtx.Provider>;
}
