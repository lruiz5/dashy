import type { DateKey, TimeKey } from "./types";

/*
 * Timezone-safe date helpers. Dates are plain `YYYY-MM-DD` keys and all
 * arithmetic happens in UTC, so server and browser always agree (no
 * hydration mismatches, no reliance on the current time during prerender).
 */

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
export const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3));
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const WEEKDAYS_SHORT = WEEKDAYS.map((d) => d.slice(0, 3));
/** Two-letter labels used on chart axes: Mo Tu We … */
export const WEEKDAYS_2 = WEEKDAYS.map((d) => d.slice(0, 2));

const pad = (n: number) => String(n).padStart(2, "0");

export function toKey(y: number, m: number, d: number): DateKey {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

export function parseKey(key: DateKey) {
  const [y, m, d] = key.split("-").map(Number);
  return { y, m, d };
}

function utc(key: DateKey) {
  const { y, m, d } = parseKey(key);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDays(key: DateKey, n: number): DateKey {
  const dt = utc(key);
  dt.setUTCDate(dt.getUTCDate() + n);
  return toKey(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

/** 0 = Sunday … 6 = Saturday */
export function weekday(key: DateKey): number {
  return utc(key).getUTCDay();
}

/** Monday of the week containing `key`. */
export function startOfWeek(key: DateKey): DateKey {
  const wd = weekday(key);
  return addDays(key, wd === 0 ? -6 : 1 - wd);
}

export function daysBetween(a: DateKey, b: DateKey): number {
  return Math.round((utc(b).getTime() - utc(a).getTime()) / 86_400_000);
}

/** Inclusive list of keys from `start` for `count` days. */
export function range(start: DateKey, count: number): DateKey[] {
  return Array.from({ length: count }, (_, i) => addDays(start, i));
}

/** 6×7 grid of keys for a month view, weeks starting Monday. */
export function monthGrid(year: number, month: number): DateKey[] {
  const first = toKey(year, month, 1);
  return range(startOfWeek(first), 42);
}

/* ---- Formatting ---------------------------------------------------------- */

/** "Friday, 4 December 2026" */
export function fmtLong(key: DateKey) {
  const { y, m, d } = parseKey(key);
  return `${WEEKDAYS[weekday(key)]}, ${d} ${MONTHS[m - 1]} ${y}`;
}

/** "Fri 4 Dec" */
export function fmtShort(key: DateKey) {
  const { m, d } = parseKey(key);
  return `${WEEKDAYS_SHORT[weekday(key)]} ${d} ${MONTHS_SHORT[m - 1]}`;
}

/** "4 Dec" */
export function fmtDayMonth(key: DateKey) {
  const { m, d } = parseKey(key);
  return `${d} ${MONTHS_SHORT[m - 1]}`;
}

export function timeToMin(t: TimeKey): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function minToTime(min: number): TimeKey {
  const h = Math.floor(min / 60) % 24;
  return `${pad(h)}:${pad(min % 60)}`;
}

/** Hours between going to bed and waking up, across midnight when needed. */
export function hoursAsleep(bed: TimeKey, woke: TimeKey) {
  return ((timeToMin(woke) - timeToMin(bed) + 24 * 60) % (24 * 60)) / 60;
}

export function greetingFor(time: TimeKey) {
  const h = Number(time.slice(0, 2));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

/** "07:05" → { hm: "07:05", ampm: "AM" } (12-hour) */
export function to12h(t: TimeKey) {
  const [h, m] = t.split(":").map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { hm: `${pad(h12)}:${pad(m)}`, ampm: h < 12 ? "AM" : "PM" };
}

/** 325 → "5h 25m", 40 → "40m", 0 → "0m" */
export function fmtMinutes(min: number) {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/** 7.67 → "7 h 40 min" */
export function fmtHours(hours: number) {
  const min = Math.round(hours * 60);
  return min % 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min / 60} h`;
}

/** "Today", "Yesterday" or "Fri 4 Dec" */
export function fmtRelativeDay(key: DateKey, today: DateKey) {
  const ago = daysBetween(key, today);
  return ago === 0 ? "Today" : ago === 1 ? "Yesterday" : fmtShort(key);
}

/** "4 Dec 2026" */
export function fmtDayMonthYear(key: DateKey) {
  return `${fmtDayMonth(key)} ${parseKey(key).y}`;
}

/** Seconds → "25:00" */
export function fmtTimer(sec: number) {
  const s = Math.max(0, Math.ceil(sec));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}
