"use client";

import { Check, Minus, Plus } from "lucide-react";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { parseHex } from "@/lib/color";
import { cn } from "@/lib/utils";

/* ---- Chip ------------------------------------------------------------------- */
interface ChipProps {
  active?: boolean;
  dot?: string;
  onClick?: () => void;
  children: ReactNode;
  /** Fully round, as on the timer. */
  pill?: boolean;
  className?: string;
}

export function Chip({ active, dot, onClick, children, pill, className }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 px-3 text-sm font-semibold transition-colors duration-150",
        pill ? "h-[30px] rounded-full" : "h-8 rr-10",
        active
          ? "bg-accent text-on-accent"
          : cn("bg-well well-ring hover:bg-well-strong hover:text-ink", pill ? "text-muted" : "text-ink-2"),
        className,
      )}
    >
      {dot && <span className="size-2 rounded-full" style={{ background: dot }} aria-hidden />}
      {children}
    </button>
  );
}

/* ---- Segmented control (radiogroup) -------------------------------------------- */
export interface SegmentOption<T extends string> {
  value: T;
  label: ReactNode;
}

interface SegmentedProps<T extends string> {
  options: SegmentOption<T>[];
  /** `null` = nothing selected (e.g. a custom range is active). */
  value: T | null;
  onChange: (v: T) => void;
  label: string;
  /** Accent-filled active segment (settings style) vs. subtle (chart range). */
  tone?: "subtle" | "accent";
  className?: string;
}

export function Segmented<T extends string>({ options, value, onChange, label, tone = "subtle", className }: SegmentedProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("inline-flex shrink-0 items-center gap-0.5 rr-10 bg-well p-[3px] well-ring", className)}
    >
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on || (value === null && i === 0) ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              "h-7 rr-8 px-2.5 text-sm font-semibold whitespace-nowrap transition-colors duration-150",
              on
                ? tone === "accent"
                  ? "bg-accent text-on-accent"
                  : "bg-well-strong text-ink shadow-[inset_0_0_0_1px_var(--line)]"
                : "text-muted hover:text-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---- Checkbox ---------------------------------------------------------------- */
interface CheckboxProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}

export function Checkbox({ checked, onChange, label }: CheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "grid size-[22px] shrink-0 place-items-center rr-7 transition-[background-color,transform] duration-150 active:scale-90",
        checked
          ? "bg-accent text-on-accent"
          : "bg-well shadow-[inset_0_0_0_1.6px_var(--line-strong)] hover:shadow-[inset_0_0_0_1.6px_var(--accent)]",
      )}
    >
      {checked && <Check size={14} strokeWidth={3} aria-hidden />}
    </button>
  );
}

/* ---- Stepper ---------------------------------------------------------------- */
interface StepperProps {
  value: ReactNode;
  onDec?: () => void;
  onInc?: () => void;
  label: string;
  /** Accent "+" button (Focus lengths style). */
  accentInc?: boolean;
  /** Wrap in a well pill (Lengths style). */
  boxed?: boolean;
  className?: string;
}

export function Stepper({ value, onDec, onInc, label, accentInc, boxed, className }: StepperProps) {
  return (
    <div className={cn("inline-flex items-center gap-2", boxed && "gap-1.5 rr-10 bg-well p-[3px] pl-1 well-ring", className)}>
      {onDec && (
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={onDec}
          className="grid size-6 place-items-center rr-7 text-ink-2 hover:bg-hover"
        >
          <Minus size={13} strokeWidth={2.2} aria-hidden />
        </button>
      )}
      <span className={cn("tabular text-sm", boxed ? "min-w-[42px] text-right font-bold text-ink" : "font-semibold text-ink-2")}>{value}</span>
      {onInc && (
        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={onInc}
          className={cn(
            "grid size-6 place-items-center rr-7 transition-colors",
            accentInc ? "bg-accent text-on-accent hover:bg-accent-hover" : "bg-well text-ink well-ring hover:bg-well-strong",
          )}
        >
          <Plus size={13} strokeWidth={2.2} aria-hidden />
        </button>
      )}
    </div>
  );
}

/* ---- Slider ------------------------------------------------------------------ */
interface SliderProps {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  label: string;
  /** Formats the value pill and the screen-reader text, e.g. `16px`. */
  format: (v: number) => string;
  /** Fill the row instead of the usual 240px. */
  wide?: boolean;
}

export function Slider({ value, onChange, min, max, step = 1, label, format, wide }: SliderProps) {
  return (
    <div className="flex items-center gap-3.5">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        aria-valuetext={format(value)}
        className={cn("slider min-w-0 flex-1", !wide && "tab:w-[240px] tab:flex-none")}
        style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
      />
      <output className="tabular grid h-7 w-[54px] shrink-0 place-items-center rr-8 bg-well-strong text-sm font-bold">{format(value)}</output>
    </div>
  );
}

/* ---- Colour field -------------------------------------------------------------- */
interface ColorFieldProps {
  /** "#rrggbb" */
  value: string;
  onChange: (hex: string) => void;
  label: string;
}

/** Swatch (opens the system colour picker) plus a hex box. Incomplete hex values are ignored until valid. */
export function ColorField({ value, onChange, label }: ColorFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && parseHex(draft) === null;
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={value}
        onChange={(e) => {
          setDraft(null);
          onChange(e.target.value);
        }}
        aria-label={`${label} colour picker`}
        className="color-swatch size-[38px] shrink-0 rr-10"
      />
      <input
        value={draft ?? value}
        onChange={(e) => {
          setDraft(e.target.value);
          const hex = parseHex(e.target.value);
          if (hex) onChange(hex);
        }}
        onBlur={() => setDraft(null)}
        spellCheck={false}
        maxLength={7}
        aria-label={`${label} hex value`}
        aria-invalid={invalid}
        className={cn(
          "tabular h-[38px] w-full min-w-0 rr-10 bg-well px-3 font-semibold outline-none well-ring tab:w-[150px]",
          invalid ? "shadow-[inset_0_0_0_1.5px_var(--bad)]" : "focus:shadow-[inset_0_0_0_1.5px_var(--accent)]",
        )}
      />
    </div>
  );
}
