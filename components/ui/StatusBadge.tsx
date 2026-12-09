import { ArrowDown, ArrowUp } from "lucide-react";
import type { ReactNode } from "react";
import type { AreaId } from "@/lib/types";
import { AREA_LABEL, areaColor, cn } from "@/lib/utils";

export type BadgeTone = "accent" | "good" | "bad" | "warn" | "info" | "neutral" | "solid";

const TONE: Record<BadgeTone, string> = {
  accent: "bg-accent-soft text-accent-text",
  good: "bg-good-soft text-good",
  bad: "bg-bad-soft text-bad",
  warn: "bg-warn-soft text-warn",
  info: "bg-info-soft text-info",
  neutral: "bg-well-strong text-ink-2",
  solid: "bg-accent text-on-accent",
};

interface StatusBadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  /** Colour dot before the label. */
  dot?: string;
  icon?: ReactNode;
  className?: string;
  size?: "sm" | "md";
}

/** Small pill for statuses, counts, deltas and labels. */
export function StatusBadge({ tone = "neutral", children, dot, icon, className, size = "sm" }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full font-bold whitespace-nowrap",
        size === "sm" ? "h-5 px-2 text-2xs" : "h-6 px-2.5 text-xs",
        TONE[tone],
        className,
      )}
    >
      {dot && <span className="size-1.5 rounded-full" style={{ background: dot }} aria-hidden />}
      {icon}
      {children}
    </span>
  );
}

/** Area tag: coloured dot + area name (no pill). */
export function AreaTag({ area, className }: { area: AreaId; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold text-muted", className)}>
      <span className="size-2 rounded-full" style={{ background: areaColor(area) }} aria-hidden />
      {AREA_LABEL[area]}
    </span>
  );
}

/** "↑ 19%" delta pill; `invert` treats a decrease as good. */
export function DeltaBadge({ value, suffix = "%", invert }: { value: number | null; suffix?: string; invert?: boolean }) {
  if (value === null) return <StatusBadge tone="neutral">new</StatusBadge>;
  const up = value >= 0;
  const good = invert ? !up : up;
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <StatusBadge tone={good ? "good" : "bad"} icon={<Icon size={11} strokeWidth={2.6} aria-hidden />}>
      <span className="sr-only">{up ? "up" : "down"} </span>
      {Math.abs(value)}
      {suffix}
    </StatusBadge>
  );
}
