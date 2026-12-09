"use client";

import { Frown, Laugh, Meh, Smile, Annoyed, type LucideIcon } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import type { AreaId, Level } from "@/lib/types";
import { AREAS, AREA_LABEL, areaColor, cn } from "@/lib/utils";
import { Chip } from "./Controls";
import { StatusBadge, type BadgeTone } from "./StatusBadge";

const BOX =
  "w-full min-w-0 rr-10 bg-well px-3 text-base outline-none well-ring transition-shadow placeholder:text-faint focus:shadow-[inset_0_0_0_1.5px_var(--accent)] aria-invalid:shadow-[inset_0_0_0_1.5px_var(--bad)]";

/* ---- Text fields --------------------------------------------------------------- */
interface FieldProps {
  label: string;
  optional?: boolean;
  /** Help text, replaced by `error` when there is one. */
  hint?: ReactNode;
  error?: string;
  className?: string;
}

function FieldShell({ id, label, optional, hint, error, className, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink-2">
        {label}
        {optional && <span className="font-medium text-muted"> (optional)</span>}
      </label>
      {children}
      {(error || hint) && (
        <p id={`${id}-hint`} className={cn("mt-1.5 text-xs", error ? "font-semibold text-bad" : "text-muted")}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, optional, hint, error, className, ...input }: FieldProps & Omit<ComponentProps<"input">, "className">) {
  const id = useId();
  return (
    <FieldShell {...{ id, label, optional, hint, error, className }}>
      <input id={id} aria-invalid={!!error} aria-describedby={error || hint ? `${id}-hint` : undefined} className={cn(BOX, "h-11")} {...input} />
    </FieldShell>
  );
}

export function TextArea({ label, optional, hint, error, className, ...input }: FieldProps & Omit<ComponentProps<"textarea">, "className">) {
  const id = useId();
  return (
    <FieldShell {...{ id, label, optional, hint, error, className }}>
      <textarea
        id={id}
        rows={4}
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${id}-hint` : undefined}
        className={cn(BOX, "block resize-y py-2.5 leading-relaxed")}
        {...input}
      />
    </FieldShell>
  );
}

/* ---- Area ---------------------------------------------------------------------- */
export function AreaPicker({ value, onChange }: { value: AreaId; onChange: (a: AreaId) => void }) {
  return (
    <ChoiceGroup label="Area">
      {AREAS.map((a) => (
        <Chip key={a} active={value === a} dot={areaColor(a)} onClick={() => onChange(a)}>
          {AREA_LABEL[a]}
        </Chip>
      ))}
    </ChoiceGroup>
  );
}

/** A labelled row of chips. */
export function ChoiceGroup({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <span id={id} className="mb-1.5 block text-sm font-semibold text-ink-2">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

/** "All" plus one chip per area, for filtering a list. */
export function AreaFilter({ value, onChange, all = "All" }: { value: AreaId | "all"; onChange: (a: AreaId | "all") => void; all?: string }) {
  return (
    <div role="group" aria-label="Filter by area" className="chip-row">
      <Chip active={value === "all"} onClick={() => onChange("all")}>
        {all}
      </Chip>
      {AREAS.map((a) => (
        <Chip key={a} active={value === a} dot={areaColor(a)} onClick={() => onChange(a)}>
          {AREA_LABEL[a]}
        </Chip>
      ))}
    </div>
  );
}

/* ---- Low … great ------------------------------------------------------------------ */
export const LEVELS: { value: Level; label: string; icon: LucideIcon; tone: BadgeTone }[] = [
  { value: 1, label: "Low", icon: Frown, tone: "bad" },
  { value: 2, label: "Meh", icon: Annoyed, tone: "warn" },
  { value: 3, label: "Okay", icon: Meh, tone: "neutral" },
  { value: 4, label: "Good", icon: Smile, tone: "accent" },
  { value: 5, label: "Great", icon: Laugh, tone: "good" },
];
export const levelLabel = (v: Level) => LEVELS[v - 1].label;

export function LevelPicker({ label, value, onChange, hideLabel }: { label: string; value: Level | null; onChange: (v: Level) => void; hideLabel?: boolean }) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={hideLabel ? "sr-only" : "mb-1.5 text-sm font-semibold text-ink-2"}>{label}</legend>
      <div className="grid grid-cols-5 gap-2">
        {LEVELS.map(({ value: v, label: text, icon: Icon }) => (
          <label
            key={v}
            className="flex cursor-pointer flex-col items-center gap-1 rr-12 bg-well py-2.5 text-xs font-semibold text-muted well-ring transition-colors hover:bg-well-strong hover:text-ink has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
          >
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="sr-only" />
            <Icon size={22} strokeWidth={1.7} aria-hidden />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function LevelBadge({ value }: { value: Level }) {
  const { label, icon: Icon, tone } = LEVELS[value - 1];
  return (
    <StatusBadge tone={tone} size="md" className="justify-self-start" icon={<Icon size={13} strokeWidth={2.1} aria-hidden />}>
      {label}
    </StatusBadge>
  );
}

/* ---- Switch ------------------------------------------------------------------------ */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200", checked ? "bg-accent" : "bg-well-strong shadow-[inset_0_0_0_1px_var(--line-strong)]")}
    >
      <span
        className={cn("absolute top-[3px] left-[3px] size-[18px] rounded-full shadow-sm transition-transform duration-200 ease-out-soft", checked ? "translate-x-5 bg-on-accent" : "bg-ink-2")}
        aria-hidden
      />
    </button>
  );
}

/* ---- Search box ---------------------------------------------------------------------- */
export function SearchField({ label, icon: Icon, ...input }: { label: string; icon: LucideIcon } & ComponentProps<"input">) {
  return (
    <label className="flex h-10 min-w-0 items-center gap-2.5 rr-12 bg-well px-3 well-ring focus-within:shadow-[inset_0_0_0_1.5px_var(--accent)]">
      <Icon size={16} className="shrink-0 text-muted" aria-hidden />
      <input type="search" aria-label={label} placeholder={label} className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-faint" {...input} />
    </label>
  );
}
