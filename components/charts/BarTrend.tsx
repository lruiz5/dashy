"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Rectangle,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
  type BarShapeProps,
  type XAxisTickContentProps,
} from "recharts";
import { useIsClient } from "@/lib/use-is-client";
import { ChartSkeleton } from "./ChartSkeleton";
import { makeTooltip } from "./ChartTooltip";

export interface BarDatum {
  key: string;
  /** X-axis tick label. */
  label: string;
  value: number;
  /** Tooltip value/label text. */
  tipValue: string;
  tipLabel: string;
  /** Emphasised bar + bold tick (e.g. today). */
  highlight?: boolean;
}

interface BarTrendProps {
  data: BarDatum[];
  height?: number;
  color?: string;
  goal?: number;
  goalColor?: string;
  yTicks?: number[];
  yFormat?: (v: number) => string;
  ariaLabel: string;
}

const AXIS_TICK = { fill: "var(--muted)", fontSize: 11, fontWeight: 600 };
const BarTip = makeTooltip((row) => ({ value: String(row.tipValue), label: String(row.tipLabel) }));

export function BarTrend({
  data,
  height = 220,
  color = "var(--accent)",
  goal,
  goalColor = "var(--accent-2)",
  yTicks,
  yFormat = (v) => String(v),
  ariaLabel,
}: BarTrendProps) {
  const isClient = useIsClient();
  const maxBar = data.length > 20 ? 18 : data.length > 10 ? 30 : 42;
  const highlightKeys = new Set(data.filter((d) => d.highlight).map((d) => d.key));

  // Recharts generates random ids while rendering, so it must not run during prerender.
  if (!isClient) return <ChartSkeleton height={height} />;

  return (
    <div role="img" aria-label={ariaLabel} className="w-full">
      <BarChart
        responsive
        style={{ width: "100%", height }}
        data={data}
        margin={{ top: 8, right: 4, bottom: 0, left: -8 }}
        barCategoryGap="22%"
      >
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis
          dataKey="key"
          tickLine={false}
          axisLine={false}
          interval={0}
          tickMargin={8}
          tick={(p: XAxisTickContentProps) => {
            const d = data[p.index];
            const showEvery = data.length > 20 ? 4 : 1;
            if (!d || (p.index % showEvery !== 0 && !d.highlight)) return <g />;
            return (
              <text
                x={Number(p.x)}
                y={Number(p.y) + 4}
                textAnchor="middle"
                fontSize={11}
                fontWeight={d.highlight ? 700 : 600}
                fill={d.highlight ? "var(--ink)" : "var(--muted)"}
              >
                {d.label}
              </text>
            );
          }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          ticks={yTicks}
          domain={yTicks ? [yTicks[0], yTicks[yTicks.length - 1]] : [0, "auto"]}
          tickFormatter={yFormat}
          tick={AXIS_TICK}
          width={52}
        />
        {goal !== undefined && (
          <ReferenceLine y={goal} stroke={goalColor} strokeWidth={2} strokeDasharray="2 4" strokeLinecap="round" ifOverflow="extendDomain" />
        )}
        <Tooltip
          content={BarTip}
          cursor={false}
          offset={12}
          isAnimationActive={false}
          allowEscapeViewBox={{ x: false, y: true }}
        />
        <Bar
          dataKey="value"
          maxBarSize={maxBar}
          isAnimationActive
          animationDuration={600}
          shape={(p: BarShapeProps) => {
            // Zero days still get a 2px stub on the baseline, like the reference.
            const h = Math.max(p.height ?? 0, 2);
            const y = (p.y ?? 0) + (p.height ?? 0) - h;
            return (
              <Rectangle
                {...p}
                y={y}
                height={h}
                fill={color}
                fillOpacity={p.isActive || highlightKeys.has(p.payload?.key) ? 1 : 0.62}
                radius={h > 12 ? [9, 9, 4, 4] : 1}
              />
            );
          }}
        />
      </BarChart>
    </div>
  );
}
