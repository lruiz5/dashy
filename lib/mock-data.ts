/**
 * Mock data for Dashy.
 *
 * Everything here is deterministic (seeded), so server and browser render the
 * same numbers. The UI never imports this file directly. It goes through
 * `lib/api.ts`, which is the single place to swap in a real backend.
 *
 * "Now" is pinned to DEMO_NOW so every widget agrees on what "today" is.
 */
import { addDays, hoursAsleep, minToTime, range, startOfWeek, timeToMin, weekday } from "./dates";
import type {
  AppNotification,
  AreaId,
  CalendarEvent,
  DateKey,
  FocusSession,
  FocusSettings,
  Goal,
  GratitudeItem,
  Habit,
  JournalEntry,
  Level,
  Milestone,
  MoodDay,
  PlanBlock,
  Quote,
  Reminders,
  SleepNight,
  UserProfile,
  Water,
  Weather,
} from "./types";

export const DEMO_NOW = { date: "2026-12-04", time: "07:05" } as const;
const TODAY: DateKey = DEMO_NOW.date;

/* ---- Seeded random -------------------------------------------------------- */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---- Reference data --------------------------------------------------------- */
export const USER: UserProfile = {
  id: "u_bizzy",
  name: "Bizzy Tech",
  email: "hello@bizzytech.example",
  city: "Eureka",
  region: "CA",
  wake: "06:30",
  bed: "22:45",
  about: "Freelance developer. Happiest before 9 am and near water.",
};

export const WEATHER: Weather = {
  city: "Eureka",
  tempF: 47,
  highF: 54,
  lowF: 41,
  condition: "Fog",
  sunrise: "07:31",
};

/** Public-domain quotes. */
export const QUOTES: Quote[] = [
  { text: "The journey of a thousand miles begins with one step.", author: "Lao Tzu" },
  { text: "Well done is better than well said.", author: "Benjamin Franklin" },
  { text: "While we are postponing, life speeds by.", author: "Seneca" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { text: "Very little is needed to make a happy life.", author: "Marcus Aurelius" },
];

/* ---- Goals ------------------------------------------------------------------- */
export const GOALS: Goal[] = [
  { id: "g1", title: "Review today's plan", area: "mind", kind: "daily", done: true },
  {
    id: "g2", title: "Three focus rounds", area: "work", kind: "daily", done: false,
    target: { current: 0, total: 3, unit: "rounds" }, tracks: "focus",
  },
  { id: "g3", title: "Walk the waterfront trail", area: "health", kind: "daily", done: false, note: "Before the rain at 15:00" },
  {
    id: "g4", title: "Spanish flashcards", area: "learning", kind: "daily", done: false,
    target: { current: 10, total: 25, unit: "cards", step: 5 },
  },
  { id: "g5", title: "Send the Q4 invoices", area: "work", kind: "daily", done: true },
  { id: "g6", title: "Fix the leaky kitchen tap", area: "home", kind: "daily", done: false },
  // This week (Mon 30 Nov – Sun 6 Dec)
  { id: "wg1", title: "Ship the invoicing feature", area: "work", kind: "weekly", done: false, due: addDays(TODAY, 1), target: { current: 3, total: 6, unit: "tasks" } },
  { id: "wg2", title: "20 miles on the bike", area: "health", kind: "weekly", done: false, due: addDays(TODAY, 2), target: { current: 12, total: 20, unit: "miles", step: 2 } },
  { id: "wg3", title: "Book the truck’s smog check", area: "home", kind: "weekly", done: true, due: addDays(TODAY, 2) },
  { id: "wg4", title: "Finish Spanish unit 7", area: "learning", kind: "weekly", done: true, due: addDays(TODAY, -1) },
  { id: "wg5", title: "Clear the garage shelves", area: "home", kind: "weekly", done: false, due: addDays(TODAY, 2) },
];

export const MILESTONES: Milestone[] = [
  { id: "m1", title: "Sign four retainer clients", area: "work", note: "Humboldt Co-op was the first.", due: "2027-03-31", target: { current: 1, total: 4, unit: "clients" } },
  { id: "m2", title: "Run the Avenue of the Giants half", area: "health", note: "Long run every Sunday.", due: "2027-05-02", target: { current: 30, total: 100, unit: "%", step: 5 } },
  { id: "m3", title: "Pass the Spanish B1 exam", area: "learning", due: "2027-05-15", target: { current: 60, total: 100, unit: "%", step: 5 } },
  { id: "m4", title: "Twelve phone-free Sundays", area: "mind", due: "2027-01-31", target: { current: 5, total: 12, unit: "Sundays" } },
  { id: "m5", title: "Build the raised garden beds", area: "home", note: "Cedar boards are already in the garage.", due: "2027-03-20", target: { current: 1, total: 4, unit: "beds" } },
];

/* ---- Habits ------------------------------------------------------------------ */
const HABIT_DAYS = 84;

function habitHistory(seed: number, rate: number, run: number, today: boolean): boolean[] {
  const rnd = mulberry32(seed);
  const h = Array.from({ length: HABIT_DAYS }, () => rnd() < rate);
  const last = HABIT_DAYS - 1;
  h[last] = today;
  // Force the current run: `run` kept days ending today (or yesterday if today is open).
  const end = today ? last : last - 1;
  for (let i = 0; i < run; i++) h[end - i] = true;
  if (end - run >= 0) h[end - run] = false;
  return h;
}

export const HABITS: Habit[] = [
  { id: "h1", name: "Meditation", cue: "Ten quiet minutes on the porch", area: "mind", icon: "meditation", history: habitHistory(11, 0.9, 38, true), bestRun: 38 },
  { id: "h2", name: "Morning stretch", cue: "Before breakfast", area: "health", icon: "stretch", history: habitHistory(23, 0.72, 6, true), bestRun: 19 },
  { id: "h3", name: "Reading", cue: "One chapter before lights out", area: "learning", icon: "reading", history: habitHistory(37, 0.82, 11, false), bestRun: 24 },
  { id: "h4", name: "Screens off by 10", cue: "Phone on the charger", area: "mind", icon: "screens", history: habitHistory(41, 0.64, 3, false), bestRun: 12 },
  { id: "h5", name: "Early start", cue: "Up by 06:30", area: "health", icon: "sunrise", history: habitHistory(53, 0.78, 9, true), bestRun: 21 },
  { id: "h6", name: "Drink enough", cue: "Refill the bottle at every break", area: "health", icon: "water", history: habitHistory(67, 0.6, 2, false), bestRun: 9 },
];

/* ---- Planner ----------------------------------------------------------------- */
const WEEK_START = startOfWeek(TODAY); // Mon 30 Nov 2026
const d = (offset: number) => addDays(WEEK_START, offset);

export const PLAN_BLOCKS: PlanBlock[] = [
  // Today (Fri)
  { id: "p1", title: "Morning routine", area: "health", date: TODAY, start: "06:30", end: "07:00", done: true },
  { id: "p2", title: "Planning & coffee", area: "mind", date: TODAY, start: "07:00", end: "07:30" },
  { id: "p3", title: "Deep work: client proposal", area: "work", date: TODAY, start: "08:00", end: "10:00" },
  { id: "p4", title: "Team stand-up", area: "work", date: TODAY, start: "10:30", end: "11:00" },
  { id: "p5", title: "Lunch walk at the marina", area: "health", date: TODAY, start: "12:00", end: "13:00" },
  { id: "p6", title: "Build: invoicing feature", area: "work", date: TODAY, start: "13:00", end: "15:30" },
  { id: "p7", title: "Spanish practice", area: "learning", date: TODAY, start: "16:00", end: "16:30" },
  { id: "p8", title: "Groceries & dinner prep", area: "home", date: TODAY, start: "18:00", end: "19:00" },
  { id: "p9", title: "Reflect & plan tomorrow", area: "mind", date: TODAY, start: "20:30", end: "21:00" },
  // Rest of the week
  { id: "w1", title: "Weekly kickoff", area: "work", date: d(0), start: "09:00", end: "10:00", done: true },
  { id: "w2", title: "Deep work: API design", area: "work", date: d(0), start: "10:00", end: "12:00", done: true },
  { id: "w3", title: "Gym: legs", area: "health", date: d(0), start: "17:30", end: "18:30", done: true },
  { id: "w4", title: "Client call: Humboldt Co-op", area: "work", date: d(1), start: "09:30", end: "10:30", done: true },
  { id: "w5", title: "Spanish class", area: "learning", date: d(1), start: "14:00", end: "15:30", done: true },
  { id: "w6", title: "Laundry & tidy", area: "home", date: d(1), start: "19:00", end: "20:00", done: true },
  { id: "w7", title: "Deep work: case study", area: "work", date: d(2), start: "08:30", end: "11:00", done: true },
  { id: "w8", title: "Dentist", area: "health", date: d(2), start: "15:00", end: "16:00", done: true },
  { id: "w9", title: "Design review", area: "work", date: d(3), start: "10:00", end: "11:30", done: true },
  { id: "w10", title: "Run: 5 mi", area: "health", date: d(3), start: "17:00", end: "18:00", done: true },
  { id: "w11", title: "Farmers market", area: "home", date: d(5), start: "09:00", end: "10:30" },
  { id: "w12", title: "Hike: Headwaters Forest", area: "health", date: d(5), start: "11:00", end: "15:00" },
  { id: "w13", title: "Weekly review", area: "mind", date: d(6), start: "10:00", end: "11:00" },
  { id: "w14", title: "Call with Mom", area: "home", date: d(6), start: "16:00", end: "17:00" },
];

/* ---- Calendar events (month view dots) ---------------------------------------- */
const EVENT_SEED: [number, string, string, AreaId][] = [
  [-23, "10:00", "Quarterly planning", "work"],
  [-20, "14:00", "Spanish class", "learning"],
  [-16, "18:30", "Book club", "learning"],
  [-13, "14:00", "Spanish class", "learning"],
  [-10, "09:00", "Car service", "home"],
  [-8, "08:00", "Thanksgiving prep", "home"],
  [-6, "14:00", "Spanish class", "learning"],
  [-3, "09:30", "Client call: Humboldt Co-op", "work"],
  [-2, "15:00", "Dentist", "health"],
  [0, "10:30", "Team stand-up", "work"],
  [0, "18:00", "Dinner with Sam", "home"],
  [1, "09:00", "Farmers market", "home"],
  [1, "11:00", "Hike: Headwaters Forest", "health"],
  [2, "10:00", "Weekly review", "mind"],
  [4, "14:00", "Spanish class", "learning"],
  [6, "12:00", "Lunch with Priya", "work"],
  [8, "19:00", "Holiday market", "home"],
  [11, "14:00", "Spanish class", "learning"],
  [13, "09:00", "Year-end review", "work"],
  [15, "17:00", "Yoga workshop", "health"],
  [20, "10:00", "Family brunch", "home"],
  [27, "20:00", "New Year's Eve", "home"],
  [33, "09:00", "Planning offsite", "work"],
];
export const EVENTS: CalendarEvent[] = EVENT_SEED.map(([off, time, title, area], i) => ({
  id: `e${i + 1}`,
  date: addDays(TODAY, off),
  time,
  title,
  area,
}));

/* ---- Focus sessions (last 56 days, none yet today) ----------------------------- */
const SESSION_TITLES: Record<AreaId, string[]> = {
  work: ["Client proposal", "Invoicing feature", "Code review", "Inbox zero", "Quarterly report", "API design"],
  learning: ["Spanish practice", "TypeScript course", "Book notes"],
  health: ["Meal planning", "Yoga flow"],
  mind: ["Journaling", "Weekly review"],
  home: ["Budget planning", "Holiday cards"],
};
const AREA_WEIGHTS: [AreaId, number][] = [
  ["work", 0.58], ["learning", 0.2], ["home", 0.1], ["health", 0.06], ["mind", 0.06],
];

function pickArea(r: number): AreaId {
  let acc = 0;
  for (const [a, w] of AREA_WEIGHTS) {
    acc += w;
    if (r < acc) return a;
  }
  return "work";
}

function buildSessions(): FocusSession[] {
  const rnd = mulberry32(2026);
  const out: FocusSession[] = [];
  for (let back = 56; back >= 1; back--) {
    const date = addDays(TODAY, -back);
    const wd = weekday(date);
    const weekend = wd === 0 || wd === 6;
    const n = weekend ? Math.floor(rnd() * 2) : 1 + Math.floor(rnd() * 4);
    let clock = 8 * 60 + 30 + Math.floor(rnd() * 4) * 15;
    for (let i = 0; i < n; i++) {
      const area = pickArea(rnd());
      const titles = SESSION_TITLES[area];
      const minutes = rnd() < 0.3 ? 50 : 25;
      out.push({
        id: `s${out.length + 1}`,
        title: titles[Math.floor(rnd() * titles.length)],
        area,
        date,
        start: minToTime(clock),
        minutes,
      });
      clock += minutes + 10 + Math.floor(rnd() * 6) * 15;
    }
  }
  return out.reverse(); // newest first
}
export const FOCUS_SESSIONS: FocusSession[] = buildSessions();

export const FOCUS_SETTINGS: FocusSettings = {
  focusMin: 25,
  shortBreakMin: 5,
  longBreakMin: 15,
  roundsBeforeLong: 4,
  goalMin: 100,
};

/* ---- Wellness ------------------------------------------------------------------ */
const toLevel = (n: number) => Math.max(1, Math.min(5, Math.round(n))) as Level;

function night(date: DateKey, bed: string, woke: string, rested: Level): SleepNight {
  return { date, bed, woke, hours: hoursAsleep(bed, woke), rested };
}

export const SLEEP: SleepNight[] = (() => {
  const rnd = mulberry32(77);
  const nights = range(addDays(TODAY, -59), 59).map((date) => {
    const weekend = weekday(date) === 0 || weekday(date) === 6;
    const bed = timeToMin("22:15") + Math.round(rnd() * 18) * 5;
    const woke = timeToMin("06:10") + Math.round(rnd() * 8) * 5 + (weekend ? 35 : 0);
    const hours = hoursAsleep(minToTime(bed), minToTime(woke));
    return night(date, minToTime(bed), minToTime(woke), toLevel((hours - 5.4) * 1.6 + (rnd() - 0.5) * 1.4));
  });
  return [...nights, night(TODAY, "22:50", "06:30", 4)];
})();

export const WATER: Water = (() => {
  const rnd = mulberry32(5);
  const days = range(addDays(TODAY, -13), 14).map((date) => ({ date, glasses: 4 + Math.floor(rnd() * 5) }));
  days[12].glasses = 6;
  days[13].glasses = 3;
  return { goal: 8, mlPerGlass: 250, lastAt: "07:00", days };
})();

const MOOD_NOTES: [daysAgo: number, level: Level, note: string][] = [
  [1, 4, "Design review went better than I feared."],
  [3, 5, "Saw otters from the boardwalk at lunch."],
  [5, 3, "Slow start, but the afternoon was mine."],
  [8, 5, "Full house, too much pie, no regrets."],
  [11, 2, "Rain all day and three meetings back to back."],
  [15, 4, "Good run. Legs felt light for once."],
  [19, 4, "Finished the book on the porch."],
];

/** The last 30 days without today, with a few days skipped. */
export const MOOD: MoodDay[] = (() => {
  const rnd = mulberry32(19);
  const notes = new Map(MOOD_NOTES.map(([ago, level, note]) => [ago, { level, note }]));
  const out: MoodDay[] = [];
  for (let ago = 29; ago >= 1; ago--) {
    const r = rnd();
    const time = minToTime(19 * 60 + Math.floor(rnd() * 34) * 5);
    const known = notes.get(ago);
    if (!known && (ago === 13 || ago === 22)) continue;
    out.push({ date: addDays(TODAY, -ago), time, level: toLevel(2.4 + r * 2.6), ...known });
  }
  return out;
})();

/* ---- Journal --------------------------------------------------------------------- */
export const JOURNAL: JournalEntry[] = [
  {
    id: "j1", date: addDays(TODAY, -1), time: "20:40", title: "The review that went fine", mood: 4, tags: ["work", "lessons"],
    body: "I had been dreading the design review since Monday. It took forty minutes, two people asked good questions, and we cut a screen nobody was going to miss.\n\nNote to self: the meeting in my head is always longer than the real one.",
  },
  {
    id: "j2", date: addDays(TODAY, -3), time: "21:05", title: "Otters at lunch", mood: 5, tags: ["nature", "small-joys"],
    body: "Walked to the waterfront instead of eating at my desk. Two river otters were working their way along the docks like they owned the place.\n\nStayed ten minutes longer than planned. The afternoon was better for it.",
  },
  {
    id: "j3", date: addDays(TODAY, -8), time: "22:10", title: "A long table", mood: 5, tags: ["family"],
    body: "Eleven people, nine chairs, one very patient oven. Grandpa told the story about the boat again and it has gained another storm.\n\nI want more evenings where nobody checks the time.",
  },
  {
    id: "j4", date: addDays(TODAY, -11), time: "20:15", title: "The printer won", mood: 2, tags: ["work", "lessons"],
    body: "One hour fighting the printer, forty minutes on hold, ten minutes on the thing I actually sat down to do.\n\nThe library prints for fifteen cents a page. That is my new printer.",
  },
  {
    id: "j5", date: addDays(TODAY, -15), time: "19:50", title: "Four easy miles", mood: 4, tags: ["health", "nature"],
    body: "Fog on the trail and nobody else out. I kept the pace slow enough to breathe through my nose and finished with something left.\n\nSlow miles still count.",
  },
  {
    id: "j6", date: addDays(TODAY, -22), time: "21:30", title: "Reading October back", mood: 3, tags: ["small-joys"],
    body: "I had forgotten half of it: the stray cat, the power cut, the pancakes at nine in the evening.\n\nNone of it was important. All of it was good to have back.",
  },
];

const GRATITUDE_SEED: [daysAgo: number, time: string, text: string][] = [
  [0, "06:50", "The foghorn instead of an alarm clock"],
  [1, "21:10", "An invoice paid the same day"],
  [1, "21:09", "The heater clicking on before I got up"],
  [1, "21:08", "The design review ending early"],
  [2, "20:55", "No cavities"],
  [2, "20:54", "Sam saving me the last empanada"],
  [4, "21:20", "Sunday with no plans until noon"],
  [4, "21:19", "Finding the good pen in an old coat"],
  [4, "21:18", "Rain on the roof, book in hand"],
];
export const GRATITUDE: GratitudeItem[] = GRATITUDE_SEED.map(([ago, time, text], i) => ({ id: `t${i + 1}`, date: addDays(TODAY, -ago), time, text }));

/* ---- Settings ---------------------------------------------------------------------- */
export const REMINDERS: Reminders = {
  water: true,
  waterEveryMin: 45,
  focusEnd: true,
  habits: true,
  reflection: false,
  weeklyReview: true,
  quietHours: true,
};

/* ---- Notifications ------------------------------------------------------------- */
export const NOTIFICATIONS: AppNotification[] = [
  { id: "n1", kind: "streak", title: "38 days of meditation", body: "That is your longest run so far.", when: "8 min ago", unread: true, href: "/habits/streaks" },
  { id: "n2", kind: "sleep", title: "You slept 7 h 40 min", body: "Lights out at 22:50, up at 06:30.", when: "35 min ago", unread: true, href: "/wellness/sleep" },
  { id: "n3", kind: "goal", title: "Invoicing is half done", body: "3 of 6 tasks ticked, and it is due tomorrow.", when: "Yesterday, 18:10", unread: true, href: "/goals/weekly" },
  { id: "n4", kind: "water", title: "Six glasses yesterday", body: "Keep a bottle on the desk today.", when: "Yesterday, 21:00", unread: false, href: "/wellness/water" },
  { id: "n5", kind: "review", title: "Last week, summed up", body: "Open Insights for the full picture.", when: "Mon, 09:00", unread: false, href: "/insights" },
];
