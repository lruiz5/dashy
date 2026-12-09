import { fmtMinutes } from "./dates";

/** Nice y-axis ticks for minute values: 30-min steps up to 2h, then hourly. */
export function minuteTicks(maxMin: number): number[] {
  const step = maxMin <= 150 ? 30 : 60;
  const top = Math.max(step * 2, Math.ceil(maxMin / step) * step);
  return Array.from({ length: top / step + 1 }, (_, i) => i * step);
}

export function fmtMinuteTick(v: number) {
  return v === 0 ? "0" : fmtMinutes(v).replace(" ", "");
}
