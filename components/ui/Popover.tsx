"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Open/close state for a trigger + floating panel.
 * Usage: `const [pop, popRef] = usePopover(); <div ref={popRef} className="relative">…`
 * Closes on outside pointer-down, Escape, and when the owning route is
 * hidden by Next's <Activity> navigation (layout-effect cleanup).
 */
export function usePopover() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useLayoutEffect(() => () => setOpen(false), []);

  const state = { open, setOpen, toggle: () => setOpen((o) => !o), close };
  // Ref is returned separately so reading `state.open` during render stays ref-free.
  return [state, rootRef] as const;
}

interface PopoverPanelProps {
  open: boolean;
  children: ReactNode;
  align?: "left" | "right";
  side?: "bottom" | "top";
  className?: string;
  label?: string;
  role?: string;
}

export function PopoverPanel({ open, children, align = "right", side = "bottom", className, label, role = "menu" }: PopoverPanelProps) {
  if (!open) return null;
  return (
    <div
      role={role}
      aria-label={label}
      className={cn(
        "pop pop-in absolute z-50 rr-14 p-1.5 text-ink",
        side === "bottom" ? "top-full mt-2" : "bottom-full mb-2",
        align === "right" ? "right-0" : "left-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return <div className="label-caps px-2.5 pt-1.5 pb-1">{children}</div>;
}

export function MenuDivider() {
  return <div className="mx-1.5 my-1 h-px bg-line" role="separator" />;
}

interface MenuItemProps {
  icon?: ReactNode;
  children: ReactNode;
  onSelect?: () => void;
  trailing?: ReactNode;
  danger?: boolean;
}

export function MenuItem({ icon, children, onSelect, trailing, danger }: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onSelect}
      className={cn(
        "flex h-9 w-full items-center gap-2.5 rr-9 px-2.5 text-left text-md font-semibold transition-colors hover:bg-hover",
        danger ? "text-bad" : "text-ink-2 hover:text-ink",
      )}
    >
      {icon && <span className="grid w-4 place-items-center text-muted">{icon}</span>}
      <span className="flex-1 truncate">{children}</span>
      {trailing}
    </button>
  );
}
