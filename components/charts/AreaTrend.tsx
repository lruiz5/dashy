"use client";

import { useId } from "react";
import { Area, AreaChart, CartesianGrid, Line, Tooltip, XAxis, YAxis } from "recharts";
import { useIsClient } from "@/lib/use-is-client";
import { ChartSkeleton } from "./ChartSkeleton";
import { makeTooltip } from "./ChartTooltip";

export interface AreaDatum {
  key: string;
  label: string;
  value: number;
  /** Optional comparison series (dashed). */
  compare?: number;
  tipValue: string;
  tipLabel: string;
}

interface AreaTrendProps {
  data: AreaDatum[];
  height?: number;
  color?: string;
  yTicks?: number[];
  yFormat?: (v: number) => string;
  /** Show every n-th x label. */
  labelEvery?: number;
  ariaLabel: string;
}

const AreaTip = makeTooltip((row) => ({ value: String(row.tipValue), label: String(row.tipLabel) }));
const AXIS_TICK = { fill: "var(--muted)", fontSize: 11, fontWeight: 600 };

export function AreaTrend({
  data,
  height = 220,
  color = "var(--accent)",
  yTicks,
  yFormat = (v) => String(v),
  labelEvery = 1,
  ariaLabel,
}: AreaTrendProps) {
  const isClient = useIsClient();
  const gid = useId().replace(/:/g, "");
  const hasCompare = data.some((d) => d.compare !== undefined);
  // Recharts generates random ids while rendering, so it must not run during prerender.
  if (!isClient) return <ChartSkeleton height={height} />;

  return (
    <div role="img" aria-label={ariaLabel} className="w-full">
      <AreaChart responsive style={{ width: "100%", height }} data={data} margin={{ top: 8, right: 22, bottom: 0, left: -8 }}>
        <defs>
          <linearGradient id={`fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.32} />
            <stop offset="100%" stopColor={color} stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          interval={labelEvery - 1}
          tick={AXIS_TICK}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          ticks={yTicks}
          domain={yTicks ? [yTicks[0], yTicks[yTicks.length - 1]] : ["auto", "auto"]}
          tickFormatter={yFormat}
          tick={AXIS_TICK}
          width={52}
        />
        <Tooltip
          content={AreaTip}
          cursor={{ stroke: "var(--line-strong)", strokeWidth: 1 }}
          offset={14}
          isAnimationActive={false}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2.6}
          fill={`url(#fill-${gid})`}
          activeDot={{ r: 5, fill: "var(--solid)", stroke: color, strokeWidth: 2.4 }}
          dot={false}
          animationDuration={700}
        />
        {hasCompare && (
          <Line
            type="monotone"
            dataKey="compare"
            stroke="var(--muted)"
            strokeWidth={1.6}
            strokeDasharray="4 5"
            dot={false}
            activeDot={false}
            animationDuration={700}
          />
        )}
      </AreaChart>
    </div>
  );
}
