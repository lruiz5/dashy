"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { minToTime, timeToMin } from "@/lib/dates";
import type { PlacedBlock } from "@/lib/plan-layout";
import type { PlanBlock } from "@/lib/types";
import { clamp, cn } from "@/lib/utils";
import { blockStyle } from "./block-style";

const SNAP_MIN = 15;
const HOLD_MS = 280;
/** Movement that still counts as a click (mouse) or as holding still (touch). */
const SLOP_PX = 6;

interface DayBlockProps {
  placed: PlacedBlock;
  hourPx: number;
  /** Hours the grid shows, which limit how far a block can move. */
  hours: [from: number, to: number];
  onOpen: (b: PlanBlock) => void;
  onMove: (b: PlanBlock, start: string, end: string, how: "drag" | "keys") => void;
}

/** A block in the time grid. Click opens it; drag or the arrow keys move it in steps of 15 minutes. */
export function DayBlock({ placed, hourPx, hours, onOpen, onMove }: DayBlockProps) {
  const { block: b, col, cols } = placed;
  const ref = useRef<HTMLButtonElement>(null);
  const press = useRef<{ y: number; scroller: Element | null; scrollTop: number; dragging: boolean; hold: number } | null>(null);
  const dragged = useRef(false); // a drag also ends in a click event, which should not open the block
  const [shift, setShift] = useState<number | null>(null); // minutes moved while dragging

  const start = timeToMin(b.start);
  const end = timeToMin(b.end);
  const limit = (minutes: number) => clamp(minutes, hours[0] * 60 - start, Math.min(hours[1] * 60, 24 * 60 - 1) - end);

  // Once a touch drag has started, the page must not scroll with the finger. React's own touch events can't prevent that.
  useEffect(() => {
    const el = ref.current;
    const onTouchMove = (e: TouchEvent) => press.current?.dragging && e.preventDefault();
    el?.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => el?.removeEventListener("touchmove", onTouchMove);
  }, []);

  const begin = (pointerId: number) => {
    if (!press.current) return;
    press.current.dragging = true;
    ref.current?.setPointerCapture(pointerId);
    setShift(0);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    dragged.current = false;
    const scroller = ref.current?.closest("[data-time-grid]") ?? null;
    const { pointerId, pointerType } = e;
    press.current = {
      y: e.clientY,
      scroller,
      scrollTop: scroller?.scrollTop ?? 0,
      dragging: false,
      hold: pointerType === "mouse" ? 0 : window.setTimeout(() => begin(pointerId), HOLD_MS),
    };
  };

  const onPointerMove = (e: PointerEvent) => {
    const p = press.current;
    if (!p) return;
    const dy = e.clientY - p.y;
    if (!p.dragging) {
      if (Math.abs(dy) < SLOP_PX) return;
      if (e.pointerType !== "mouse") return cancel(); // moved before the hold: this is a scroll
      begin(e.pointerId);
    }
    const scrolled = (p.scroller?.scrollTop ?? 0) - p.scrollTop;
    setShift(limit(Math.round((((dy + scrolled) / hourPx) * 60) / SNAP_MIN) * SNAP_MIN));
  };

  const cancel = () => {
    window.clearTimeout(press.current?.hold);
    press.current = null;
    setShift(null);
  };

  const onPointerUp = () => {
    if (press.current?.dragging) {
      dragged.current = true;
      if (shift) onMove(b, minToTime(start + shift), minToTime(end + shift), "drag");
    }
    cancel();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const direction = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
    if (!direction) return;
    e.preventDefault();
    const by = limit(direction * SNAP_MIN);
    if (by) onMove(b, minToTime(start + by), minToTime(end + by), "keys");
  };

  const from = start + (shift ?? 0);
  const height = Math.max(24, ((end - start) / 60) * hourPx - 4);
  const time = `${minToTime(from)}–${minToTime(end + (shift ?? 0))}`;

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => !dragged.current && onOpen(b)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={cancel}
      onContextMenu={(e) => press.current?.dragging && e.preventDefault()}
      onKeyDown={onKeyDown}
      aria-label={`${b.title}, ${time.replace("–", " to ")}${b.done ? ", done" : ""}`}
      aria-describedby="time-grid-help"
      className={cn(
        "absolute flex touch-pan-y flex-col justify-start overflow-hidden rr-10 px-3 text-left select-none [-webkit-touch-callout:none] hover:brightness-110 focus-visible:z-10",
        height > 30 ? "py-1.5" : "py-0.5",
        shift !== null ? "z-20 cursor-grabbing opacity-90 outline-2 outline-accent" : "cursor-grab transition-[top] duration-150",
        b.done && shift === null && "opacity-75",
      )}
      style={{
        top: ((from - hours[0] * 60) / 60) * hourPx + 2,
        height,
        left: `calc(64px + (100% - 72px) * ${col / cols})`,
        width: `calc((100% - 72px) / ${cols} - ${cols > 1 ? 4 : 0}px)`,
        ...blockStyle(b.area, b.done),
      }}
    >
      <span className={cn("block w-full truncate text-sm leading-snug font-semibold", b.done && "line-through")}>{b.title}</span>
      {height > 40 && <span className="tabular block text-xs leading-snug text-ink-2">{time}</span>}
    </button>
  );
}
