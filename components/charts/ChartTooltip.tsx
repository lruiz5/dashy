"use client";

import type { TooltipContentProps } from "recharts";

type Formatter = (payload: Record<string, unknown>) => { value: string; label: string };

/**
 * Light "paper" tooltip chip: bold value on top, muted label below.
 * Same look in both themes.
 */
export function makeTooltip(format: Formatter) {
  function ChartTooltip({ active, payload }: TooltipContentProps) {
    if (!active || !payload?.length) return null;
    const row = payload[0]?.payload as Record<string, unknown> | undefined;
    if (!row) return null;
    const { value, label } = format(row);
    return (
      <div className="pointer-events-none rr-9 bg-tooltip px-2.5 py-[7px] text-tooltip-ink shadow-card">
        <div className="text-base leading-tight font-bold">{value}</div>
        <div className="text-xs leading-tight opacity-70">{label}</div>
      </div>
    );
  }
  return ChartTooltip;
}
