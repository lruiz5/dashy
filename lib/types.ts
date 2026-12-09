/**
 * Domain types for Dashy.
 * These describe the shape the UI expects from the data layer (`lib/api.ts`).
 * Keep them API-shaped (plain JSON, ISO-ish strings) so a real backend can
 * return the same objects.
 */

/** Calendar date key, `YYYY-MM-DD`. */
export type DateKey = string;
/** Wall-clock time, 24h `HH:MM`. */
export type TimeKey = string;

export type AreaId = "work" | "health" | "mind" | "learning" | "home";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  city: string;
  region: string;
  /** Optional avatar image path; initials are shown when missing. */
  avatarUrl?: string;
  wake: TimeKey;
  bed: TimeKey;
  about: string;
}

export interface Weather {
  city: string;
  tempF: number;
  highF: number;
  lowF: number;
  condition: string;
  sunrise: TimeKey;
}

export interface Quote {
  text: string;
  author: string;
}

export interface GoalTarget {
  current: number;
  total: number;
  /** Plural unit, e.g. "pages", "sessions". "%" for progress without a countable unit. */
  unit: string;
  /** How much one press of "+" adds. Default 1. */
  step?: number;
}

export interface Goal {
  id: string;
  title: string;
  area: AreaId;
  kind: "daily" | "weekly";
  done: boolean;
  /** Countable goals have a target; one-step goals do not. */
  target?: GoalTarget;
  note?: string;
  /** Weekly goals: last day to finish it. */
  due?: DateKey;
  /** "focus" = every finished focus round adds one to the target. */
  tracks?: "focus";
}

/** A long-running goal with a deadline. */
export interface Milestone {
  id: string;
  title: string;
  area: AreaId;
  note?: string;
  due: DateKey;
  target: GoalTarget;
}

export interface Habit {
  id: string;
  name: string;
  cue: string;
  area: AreaId;
  icon: HabitIcon;
  /**
   * One entry per day, oldest first, ending with "today".
   * `true` = kept, `false` = missed. It starts on the day the habit was added,
   * so days before that count neither way.
   */
  history: boolean[];
  /** Longest run so far, including days that are no longer in `history`. */
  bestRun: number;
}

export type HabitIcon =
  | "meditation"
  | "stretch"
  | "reading"
  | "screens"
  | "sunrise"
  | "water"
  | "walk"
  | "food"
  | "music"
  | "writing";

export interface PlanBlock {
  id: string;
  title: string;
  area: AreaId;
  date: DateKey;
  start: TimeKey;
  end: TimeKey;
  done?: boolean;
}

export interface CalendarEvent {
  id: string;
  date: DateKey;
  time: TimeKey;
  title: string;
  area: AreaId;
}

export interface FocusSession {
  id: string;
  title: string;
  area: AreaId;
  date: DateKey;
  start: TimeKey;
  minutes: number;
}

export interface SleepNight {
  /** The morning the night ended on. */
  date: DateKey;
  bed: TimeKey;
  woke: TimeKey;
  hours: number;
  rested: Level;
}

/** 1 (low) – 5 (great), used for mood and for how rested you feel. */
export type Level = 1 | 2 | 3 | 4 | 5;

export interface WaterDay {
  date: DateKey;
  glasses: number;
}

export interface Water {
  goal: number;
  mlPerGlass: number;
  /** When today's latest glass was added; the next reminder counts from here. */
  lastAt: TimeKey;
  /** Oldest first, ending with today. */
  days: WaterDay[];
}

/** One mood per day; logging again replaces it. */
export interface MoodDay {
  date: DateKey;
  time: TimeKey;
  level: Level;
  note?: string;
}

export interface JournalEntry {
  id: string;
  date: DateKey;
  time: TimeKey;
  title: string;
  body: string;
  mood: Level;
  /** Without the "#". */
  tags: string[];
}

export interface GratitudeItem {
  id: string;
  date: DateKey;
  time: TimeKey;
  text: string;
}

export interface Reminders {
  water: boolean;
  waterEveryMin: number;
  focusEnd: boolean;
  habits: boolean;
  reflection: boolean;
  weeklyReview: boolean;
  quietHours: boolean;
}

export interface SupportMessage {
  id: string;
  date: DateKey;
  time: TimeKey;
  topic: string;
  body: string;
}

export type NotificationKind = "streak" | "sleep" | "goal" | "water" | "review";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  /** Display label, e.g. "12 min ago". */
  when: string;
  unread: boolean;
  /** Page to open when it is clicked. */
  href: string;
}

export interface FocusSettings {
  focusMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  roundsBeforeLong: number;
  /** Daily focus goal in minutes (the goal line on focus charts). */
  goalMin: number;
}

export interface Now {
  date: DateKey;
  time: TimeKey;
}

/** Everything that belongs to the user. Loaded once by `getAppData`, then kept in the data store. */
export interface AppData {
  user: UserProfile;
  goals: Goal[];
  milestones: Milestone[];
  habits: Habit[];
  plan: PlanBlock[];
  events: CalendarEvent[];
  /** Newest first. */
  sessions: FocusSession[];
  focus: FocusSettings;
  /** Oldest first. */
  sleep: SleepNight[];
  water: Water;
  /** Oldest first. */
  mood: MoodDay[];
  /** Newest first. */
  journal: JournalEntry[];
  /** Newest first. */
  gratitude: GratitudeItem[];
  reminders: Reminders;
  notifications: AppNotification[];
  /** Newest first. */
  messages: SupportMessage[];
  /** Soundscape volume, 0-100. */
  soundVolume: number;
}

/** Day-level metrics used by Insights. */
export interface DayMetrics {
  date: DateKey;
  focusMin: number;
  habitsKeptPct: number;
  sleepH: number;
}
