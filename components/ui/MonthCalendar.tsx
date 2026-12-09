"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { MONTHS, fmtShort, monthGrid, parseKey } from "@/lib/dates";
import type { DateKey } from "@/lib/types";
import { cn } from "@/lib/utils";

const DOW_LONG = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DOW_SHORT = ["M", "T", "W", "T", "F", "S", "S"];

interface MonthCalendarProps {
  year: number;
  month: number; // 1-12
  onMonthChange: (year: number, month: number) => void;
  today: DateKey;
  /** Up to 3 colour dots under a day. */
  dots?: (date: DateKey) => string[];
  range?: { start?: DateKey; end?: DateKey };
  onSelect?: (date: DateKey) => void;
  maxDate?: DateKey;
  size?: "lg" | "sm";
  className?: string;
}

export function MonthCalendar({
  year,
  month,
  onMonthChange,
  today,
  dots,
  range,
  onSelect,
  maxDate,
  size = "lg",
  className,
}: MonthCalendarProps) {
  const days = monthGrid(year, month);
  const lg = size === "lg";
  const step = (dir: number) => {
    const m0 = month - 1 + dir;
    onMonthChange(year + Math.floor(m0 / 12), ((m0 % 12) + 12) % 12 + 1);
  };
  const { start, end } = range ?? {};
  const lo = start && end && start > end ? end : start;
  const hi = start && end && start > end ? start : end;

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" onClick={() => step(-1)} aria-label="Previous month" className="grid size-7 place-items-center rr-8 text-ink-2 hover:bg-hover">
          <ChevronLeft size={16} aria-hidden />
        </button>
        <span className={cn("font-bold tracking-[0.1em] uppercase", lg ? "text-[calc(13px*var(--text-scale))]" : "text-xs")} aria-live="polite">
          {MONTHS[month - 1]} {year}
        </span>
        <button type="button" onClick={() => step(1)} aria-label="Next month" className="grid size-7 place-items-center rr-8 text-ink-2 hover:bg-hover">
          <ChevronRight size={16} aria-hidden />
        </button>
      </div>
      <div role="group" aria-label={`${MONTHS[month - 1]} ${year}`} className="grid grid-cols-7">
        {(lg ? DOW_LONG : DOW_SHORT).map((d, i) => (
          <span key={i} aria-hidden className={cn("label-caps pb-1.5 text-center", lg && "tracking-[0.04em]")}>
            {d}
          </span>
        ))}
        {days.map((date) => {
          const { m, d } = parseKey(date);
          const out = m !== month;
          const isToday = date === today;
          const disabled = !!maxDate && date > maxDate;
          const inRange = lo && hi && date >= lo && date <= hi;
          const isEdge = date === lo || date === hi;
          const dayDots = dots?.(date) ?? [];
          return (
            <button
              key={date}
              type="button"
              disabled={disabled}
              onClick={() => onSelect?.(date)}
              aria-label={`${fmtShort(date)}${dayDots.length ? `, ${dayDots.length} event${dayDots.length > 1 ? "s" : ""}` : ""}`}
              aria-current={isToday ? "date" : undefined}
              aria-pressed={onSelect && range ? !!isEdge : undefined}
              className={cn(
                "group relative grid place-items-center font-semibold transition-colors disabled:opacity-30",
                lg ? "h-[38px] text-md" : "h-8 text-sm",
                out ? "text-muted/70" : "text-ink",
                inRange && !isEdge && "bg-accent-soft",
              )}
            >
              <span
                className={cn(
                  "tabular grid place-items-center rounded-full transition-colors",
                  lg ? "size-8" : "size-7",
                  isToday || isEdge ? "bg-accent text-on-accent" : "group-hover:bg-well-strong",
                )}
              >
                {d}
              </span>
              {dayDots.length > 0 && (
                <span className={cn("absolute flex gap-[3px]", lg ? "bottom-[-1px]" : "bottom-0")} aria-hidden>
                  {dayDots.slice(0, 3).map((c, i) => (
                    <span key={i} className="size-[3.5px] rounded-full" style={{ background: c }} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
