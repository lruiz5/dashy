import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { DeltaBadge } from "./StatusBadge";

export interface KpiCardProps {
  label: string;
  value: ReactNode;
  icon?: LucideIcon;
  /** Percentage change vs. the comparison period; null = no baseline. */
  delta?: number | null;
  /** Treat a negative delta as good (e.g. "time to inbox zero"). */
  invertDelta?: boolean;
  /** Text after the delta badge, or the whole footer when no delta. */
  hint?: ReactNode;
  className?: string;
  index?: number;
}

/** Compact metric tile: label, big value, delta + hint. */
export function KpiCard({ label, value, icon: Icon, delta, invertDelta, hint, className, index }: KpiCardProps) {
  return (
    <div
      className={cn("glass flex min-w-0 flex-col gap-1.5 rounded-card p-4", index !== undefined && "rise-in", className)}
      style={index !== undefined ? ({ "--i": index } as React.CSSProperties) : undefined}
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-muted">
        {Icon && <Icon size={14} strokeWidth={2} className="shrink-0 text-accent-text" aria-hidden />}
        <span className="truncate">{label}</span>
      </div>
      <div className="tabular font-heading text-4xl leading-tight font-semibold tracking-[-0.01em] text-ink">{value}</div>
      {(delta !== undefined || hint) && (
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-muted">
          {delta !== undefined && <DeltaBadge value={delta} invert={invertDelta} />}
          {hint && <span className="min-w-0">{hint}</span>}
        </div>
      )}
    </div>
  );
}
