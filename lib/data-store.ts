"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { daysBetween } from "./dates";
import { DATA_KEY } from "./restore";
import type { AppData, FocusSession, Level, MoodDay, Now, SleepNight } from "./types";

/**
 * The app's data in the browser. It starts from what `getAppData` returned on the server, and every
 * change is saved to localStorage, so the demo remembers what you did.
 *
 * Read with `useData()`, change with `useStore()`. Going live: send the change to your API in `update`.
 */

const VERSION = 1;

/** The parts of AppData that are lists of things with an id. */
type ListKey = "goals" | "milestones" | "habits" | "plan" | "sessions" | "journal" | "gratitude" | "messages" | "notifications";
type Item<K extends ListKey> = AppData[K][number];

export type DataStore = ReturnType<typeof createDataStore>;

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Reads saved data. Anything missing or of the wrong kind falls back to the starting data. */
function load(initial: AppData, now: Now): AppData {
  try {
    const saved = JSON.parse(localStorage.getItem(DATA_KEY) ?? "null");
    if (saved?.v !== VERSION || typeof saved.data !== "object" || !saved.data) return initial;
    const data = { ...initial } as Record<string, unknown>;
    for (const [key, start] of Object.entries(initial)) {
      const value = saved.data[key];
      if (value === null || typeof value !== typeof start || Array.isArray(value) !== Array.isArray(start)) continue;
      data[key] = Array.isArray(start) || typeof start !== "object" ? value : { ...start, ...value };
    }
    return rollForward(data as unknown as AppData, daysBetween(saved.day, now.date), now);
  } catch {
    return initial;
  }
}

/** Habit history and water end with "today", so add the days that passed since the data was saved. */
function rollForward(data: AppData, days: number, now: Now): AppData {
  if (!(days > 0)) return data;
  return {
    ...data,
    habits: data.habits.map((h) => ({ ...h, history: [...h.history, ...Array<boolean>(days).fill(false)] })),
    water: { ...data.water, days: [...data.water.days, { date: now.date, glasses: 0 }] },
  };
}

export function createDataStore(initial: AppData, now: Now) {
  let data: AppData | null = null; // read from localStorage on first use in the browser
  const listeners = new Set<() => void>();

  const get = () => (data ??= load(initial, now));

  const emit = () => listeners.forEach((l) => l());

  /** Another tab changed the data: read it again. */
  const onStorage = (e: StorageEvent) => {
    if (e.key !== DATA_KEY && e.key !== null) return;
    data = null;
    emit();
  };

  /** The single way to change data: save it, then tell every component that shows it. */
  function update(change: (d: AppData) => AppData) {
    data = change(get());
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify({ v: VERSION, day: now.date, data }));
    } catch {
      /* storage full or blocked: changes last until the page is reloaded */
    }
    emit();
  }

  const setList = <K extends ListKey>(key: K, change: (list: Item<K>[]) => Item<K>[]) =>
    update((d) => ({ ...d, [key]: change(d[key] as Item<K>[]) }));

  const store = {
    get,
    update,
    initial,

    subscribe(listener: () => void) {
      if (listeners.size === 0) window.addEventListener("storage", onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },

    /* Lists */
    add<K extends ListKey>(key: K, item: Item<K>, at: "start" | "end" = "end") {
      setList(key, (list) => (at === "start" ? [item, ...list] : [...list, item]));
    },
    patch<K extends ListKey>(key: K, id: string, change: Partial<Item<K>>) {
      setList(key, (list) => list.map((x) => (x.id === id ? { ...x, ...change } : x)));
    },
    /** Returns a function that puts the item back where it was. */
    remove<K extends ListKey>(key: K, id: string): () => void {
      const index = (get()[key] as Item<K>[]).findIndex((x) => x.id === id);
      const item = get()[key][index] as Item<K>;
      if (!item) return () => {};
      setList(key, (list) => list.filter((x) => x.id !== id));
      return () => setList(key, (list) => (list.some((x) => x.id === id) ? list : list.toSpliced(index, 0, item)));
    },

    /** One press of + or − on a goal or milestone. A goal is done once it reaches its target. */
    stepTarget(key: "goals" | "milestones", id: string, direction: 1 | -1) {
      const item = (get()[key] as { id: string; target?: AppData["milestones"][number]["target"] }[]).find((x) => x.id === id);
      if (!item?.target) return;
      const { current, total, step = 1 } = item.target;
      const target = { ...item.target, current: Math.max(0, Math.min(total, current + direction * step)) };
      if (key === "goals") store.patch("goals", id, { target, done: target.current === total });
      else store.patch("milestones", id, { target });
    },

    toggleHabit(id: string, daysAgo: number) {
      setList("habits", (list) =>
        list.map((h) => {
          if (h.id !== id) return h;
          // Ticking a day before the habit was added moves its start back to that day.
          const missing = Math.max(0, daysAgo + 1 - h.history.length);
          const history = [...Array<boolean>(missing).fill(false), ...h.history];
          const i = history.length - 1 - daysAgo;
          history[i] = !history[i];
          return { ...h, history };
        }),
      );
    },

    setWater(glasses: number) {
      update((d) => ({
        ...d,
        water: {
          ...d.water,
          lastAt: glasses > todaysGlasses(d, now) ? now.time : d.water.lastAt,
          days: [...d.water.days.filter((w) => w.date !== now.date), { date: now.date, glasses: Math.max(0, Math.min(20, glasses)) }],
        },
      }));
    },

    logSleep(night: SleepNight) {
      update((d) => ({ ...d, sleep: [...d.sleep.filter((n) => n.date !== night.date), night] }));
    },

    logMood(level: Level, note: string) {
      const day: MoodDay = { date: now.date, time: now.time, level, ...(note ? { note } : {}) };
      update((d) => ({ ...d, mood: [...d.mood.filter((m) => m.date !== now.date), day] }));
    },

    /** Saves a finished focus round and adds it to goals that count focus rounds. */
    addSession(session: FocusSession) {
      update((d) => ({
        ...d,
        sessions: [session, ...d.sessions],
        goals: d.goals.map((g) => {
          if (g.tracks !== "focus" || !g.target || g.done) return g;
          const current = Math.min(g.target.total, g.target.current + 1);
          return { ...g, target: { ...g.target, current }, done: current === g.target.total };
        }),
      }));
    },

    /** Back to the starting data. */
    reset() {
      data = initial;
      try {
        localStorage.removeItem(DATA_KEY);
      } catch {
        /* nothing was saved */
      }
      emit();
    },
  };
  return store;
}

export const todaysGlasses = (d: AppData, now: Now) => d.water.days.find((w) => w.date === now.date)?.glasses ?? 0;

/* ---- React ---------------------------------------------------------------------- */

export const DataCtx = createContext<{ store: DataStore; now: Now } | null>(null);

function useDataContext() {
  const ctx = useContext(DataCtx);
  if (!ctx) throw new Error("useData must be used inside <DataProvider>");
  return ctx;
}

/** The current data. The component re-renders when any of it changes. */
export function useData(): AppData {
  const { store } = useDataContext();
  return useSyncExternalStore(store.subscribe, store.get, () => store.initial);
}

/** The actions that change the data. */
export const useStore = () => useDataContext().store;

export const useNow = () => useDataContext().now;
