import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BarProps {
  value: number; // 0..1
  color?: string;
  className?: string;
  label?: string;
  height?: number;
}

export function ProgressBar({ value, color = "var(--accent)", className, label, height = 6 }: BarProps) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("w-full overflow-hidden rounded-full bg-well-strong", className)}
      style={{ height }}
    >
      <div
        className="h-full rounded-full transition-[width] duration-500 ease-out-soft"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}

interface RingProps {
  value: number; // 0..1
  size: number;
  /** Size below the tablet breakpoint (761px), when it should shrink on phones. */
  mobileSize?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: ReactNode;
  className?: string;
  label?: string;
}

/** Circular progress ring, starting at 12 o'clock, clockwise. */
export function Ring({ value, size, mobileSize, stroke = 6, color = "var(--accent)", track = "var(--line)", children, className, label }: RingProps) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div
      className={cn(
        "relative grid shrink-0 place-items-center",
        mobileSize ? "size-[var(--ring-m)] tab:size-[var(--ring)]" : "size-[var(--ring)]",
        className,
      )}
      style={{ "--ring": `${size}px`, "--ring-m": `${mobileSize ?? size}px` } as React.CSSProperties}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      <svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          style={{ transition: "stroke-dashoffset .6s var(--ease)" }}
        />
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}
