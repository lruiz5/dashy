"use client";

import { CalendarRange } from "lucide-react";
import { useState } from "react";
import { addDays, daysBetween, fmtDayMonth, parseKey } from "@/lib/dates";
import type { DateKey } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Segmented } from "./Controls";
import { MonthCalendar } from "./MonthCalendar";
import { PopoverPanel, usePopover } from "./Popover";

export type RangePreset = "7d" | "14d" | "28d" | "custom";

export interface DateRange {
  preset: RangePreset;
  start: DateKey;
  end: DateKey;
  /** Inclusive day count. */
  days: number;
}

export function presetRange(preset: Exclude<RangePreset, "custom">, end: DateKey): DateRange {
  const days = Number(preset.replace("d", ""));
  return { preset, start: addDays(end, -(days - 1)), end, days };
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (r: DateRange) => void;
  /** Latest selectable day (usually today). */
  maxDate: DateKey;
  /** Hide the custom-range popover. */
  presetsOnly?: boolean;
  className?: string;
}

/**
 * Range control: 7 / 14 / 28-day presets plus an optional custom range
 * picked on a month calendar (two clicks: start, then end).
 */
export function DateRangePicker({ value, onChange, maxDate, presetsOnly, className }: DateRangePickerProps) {
  const [pop, popRef] = usePopover();
  const [draft, setDraft] = useState<{ start?: DateKey; end?: DateKey }>({});
  const { y, m } = parseKey(value.end);
  const [view, setView] = useState({ y, m });

  const pick = (date: DateKey) => {
    if (!draft.start || draft.end) {
      setDraft({ start: date });
      return;
    }
    const [s, e] = date < draft.start ? [date, draft.start] : [draft.start, date];
    setDraft({ start: s, end: e });
    onChange({ preset: "custom", start: s, end: e, days: daysBetween(s, e) + 1 });
    pop.close();
  };

  const options = [
    { value: "7d" as const, label: "7 days" },
    { value: "14d" as const, label: "14 days" },
    { value: "28d" as const, label: "28 days" },
  ];

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <Segmented
        label="Date range"
        options={options}
        value={value.preset === "custom" ? null : value.preset}
        onChange={(p) => onChange(presetRange(p, maxDate))}
      />
      {!presetsOnly && (
        <div ref={popRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setDraft(value.preset === "custom" ? { start: value.start, end: value.end } : {});
              pop.toggle();
            }}
            aria-expanded={pop.open}
            aria-haspopup="dialog"
            className={cn(
              "inline-flex h-[34px] items-center gap-1.5 rr-10 px-2.5 text-sm font-semibold well-ring transition-colors",
              value.preset === "custom" ? "bg-well-strong text-ink" : "bg-well text-muted hover:text-ink",
            )}
          >
            <CalendarRange size={14} aria-hidden />
            {value.preset === "custom" ? `${fmtDayMonth(value.start)} – ${fmtDayMonth(value.end)}` : "Custom"}
          </button>
          <PopoverPanel open={pop.open} role="dialog" label="Choose a date range" className="w-[272px] p-3">
            <MonthCalendar
              size="sm"
              year={view.y}
              month={view.m}
              onMonthChange={(yy, mm) => setView({ y: yy, m: mm })}
              today={maxDate}
              maxDate={maxDate}
              range={draft}
              onSelect={pick}
            />
            <p className="mt-2 text-center text-xs font-semibold text-muted">
              {draft.start && !draft.end ? "Now pick the last day" : "Pick the first day"}
            </p>
          </PopoverPanel>
        </div>
      )}
    </div>
  );
}
