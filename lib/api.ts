/**
 * Data access layer: the only file that knows where the data comes from.
 *
 * Today it returns the mock data. To connect a real backend:
 *  - Reading: replace the bodies below with `fetch` calls or database queries that return the same types.
 *  - Writing: every change goes through `update` in lib/data-store.ts, which saves to the browser.
 *    Send the change to your API from there.
 *
 * Note (Next.js Cache Components): once these do real I/O, either mark them `"use cache"` (with
 * `cacheLife`/`cacheTag`) or wrap the component that reads them in <Suspense>, so the static shell can
 * still prerender.
 */
import * as mock from "./mock-data";
import type { AppData, Now, Quote, Weather } from "./types";

/** The app's notion of "now". Swap for real time when going live. */
export function getNow(): Now {
  return { ...mock.DEMO_NOW };
}

/** Everything that belongs to the signed-in user. */
export async function getAppData(): Promise<AppData> {
  return {
    user: mock.USER,
    goals: mock.GOALS,
    milestones: mock.MILESTONES,
    habits: mock.HABITS,
    plan: mock.PLAN_BLOCKS,
    events: mock.EVENTS,
    sessions: mock.FOCUS_SESSIONS,
    focus: mock.FOCUS_SETTINGS,
    sleep: mock.SLEEP,
    water: mock.WATER,
    mood: mock.MOOD,
    journal: mock.JOURNAL,
    gratitude: mock.GRATITUDE,
    reminders: mock.REMINDERS,
    notifications: mock.NOTIFICATIONS,
    messages: [],
    soundVolume: 50,
  };
}

export async function getWeather(): Promise<Weather> {
  return mock.WEATHER;
}

export async function getQuotes(): Promise<Quote[]> {
  return mock.QUOTES;
}
