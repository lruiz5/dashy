"use client";

import { X } from "lucide-react";
import { useEffectEvent, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { IconButton } from "./Button";

interface DialogProps {
  title: ReactNode;
  subtitle?: ReactNode;
  onClose: () => void;
  /** "center" for forms, "right" for a drawer with details. */
  placement?: "center" | "right";
  children: ReactNode;
  className?: string;
}

/**
 * Modal built on the native <dialog>: the browser keeps focus inside, makes the page behind it inert and
 * returns focus afterwards. Render it to open it, stop rendering it to close it.
 * Add `data-autofocus` to the field that should get the cursor.
 */
export function Dialog({ title, subtitle, onClose, placement = "center", children, className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = useEffectEvent(onClose);

  // A layout effect, so closing happens while the dialog is still on the page and focus can go back.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.showModal();
    el.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onCancel = (e: Event) => {
      e.preventDefault();
      close();
    };
    el.addEventListener("cancel", onCancel);
    return () => {
      el.removeEventListener("cancel", onCancel);
      el.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // The dialog has no padding of its own, so a press directly on it is a press on the backdrop.
      onPointerDown={(e) => e.target === e.currentTarget && onClose()}
      className={cn("dialog", placement === "right" ? "dialog--right" : "dialog--center", className)}
    >
      <div className={cn("flex max-h-[inherit] flex-col", placement === "right" && "h-full")}>
        <div className={cn("flex items-start gap-3 px-6 pt-5 pb-4", placement === "right" && "border-b border-line")}>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-heading text-2xl leading-tight font-semibold">
              {title}
            </h2>
            {subtitle && <div className="mt-1 text-sm text-muted">{subtitle}</div>}
          </div>
          <IconButton icon={X} label="Close" look="plain" size={32} onClick={onClose} />
        </div>
        {children}
      </div>
    </dialog>
  );
}

/** Scrolling middle part of a dialog. */
export function DialogBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("scroll-thin min-h-0 flex-1 overflow-y-auto px-6 py-1", className)}>{children}</div>;
}

/** Buttons along the bottom edge. */
export function DialogFooter({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-end gap-2 px-6 pt-5 pb-5">{children}</div>;
}

/**
 * State for an open dialog or selected item on a page. Next keeps visited pages in memory, so this clears
 * the value when the page is left; otherwise the dialog would still be open on the way back.
 */
export function usePageState<T>(empty: T) {
  const [value, setValue] = useState(empty);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only on leaving the page
  useLayoutEffect(() => () => setValue(empty), []);
  return [value, setValue] as const;
}

