"use client";

import { CalendarClock, ChevronLeft, ChevronRight, ListOrdered, Shapes, Sparkles } from "lucide-react";
import { useEffect, useRef } from "react";
import { ComposeButton } from "@/components/shell/ComposeButton";
import { useToast } from "@/components/shell/toast";
import { Button, IconButton } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { usePageState } from "@/components/ui/Dialog";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useData, useNow, useStore } from "@/lib/data-store";
import { addDays, fmtLong, minToTime, timeToMin } from "@/lib/dates";
import { hoursFor, placeBlocks } from "@/lib/plan-layout";
import { blockMinutes, blocksOn, sum } from "@/lib/selectors";
import type { PlanBlock } from "@/lib/types";
import { setPlannerDate, usePlannerDate } from "@/lib/use-planner-date";
import { AREAS, AREA_LABEL, areaColor, cn, plural } from "@/lib/utils";
import { BlockDrawer } from "./BlockDrawer";
import { DayBlock } from "./DayBlock";

const USUAL_HOURS: [number, number] = [6, 23];
const HOUR_PX = 56;

const fmtHoursShort = (minutes: number) => `${(minutes / 60).toFixed(1).replace(/\.0$/, "")} h`;

export function PlannerDay() {
  const { plan, events } = useData();
  const store = useStore();
  const toast = useToast();
  const now = useNow();
  const date = usePlannerDate();
  const [openId, setOpenId] = usePageState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const day = blocksOn(plan, date);
  const dayEvents = events.filter((e) => e.date === date).sort((a, b) => a.time.localeCompare(b.time));
  const hours = hoursFor(day, USUAL_HOURS);
  const [firstHour, lastHour] = hours;
  const isToday = date === now.date;
  const nowMin = timeToMin(now.time);
  const currentId = isToday ? day.find((b) => b.start <= now.time && now.time < b.end)?.id : undefined;
  const byArea = AREAS.map((area) => ({ area, min: sum(day.filter((b) => b.area === area).map(blockMinutes)) })).filter((r) => r.min > 0);
  const openBlock = plan.find((b) => b.id === openId);

  // Start an hour before now, or at eight on other days.
  useEffect(() => {
    const target = (isToday ? nowMin - 60 : 8 * 60) - firstHour * 60;
    scrollRef.current?.scrollTo({ top: Math.max(0, (target / 60) * HOUR_PX) });
  }, [date, isToday, nowMin, firstHour]);

  const move = (b: PlanBlock, start: string, end: string, how: "drag" | "keys") => {
    store.patch("plan", b.id, { start, end });
    if (how === "drag") toast(`Moved to ${start}`, () => store.patch("plan", b.id, { start: b.start, end: b.end }));
  };

  const nowTop = isToday && nowMin >= firstHour * 60 && nowMin <= lastHour * 60 ? ((nowMin - firstHour * 60) / 60) * HOUR_PX : null;

  return (
    <div className="grid grid-cols-1 items-start gap-[var(--gap)] lap:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card index={1}>
        <CardHeader
          title="Time grid"
          icon={CalendarClock}
          action={
            <ComposeButton size="sm" request={{ kind: "block", date }}>
              Block
            </ComposeButton>
          }
        />
        <div className="mb-3 flex items-center gap-2">
          <IconButton icon={ChevronLeft} label="Previous day" size={32} onClick={() => setPlannerDate(addDays(date, -1))} />
          <span className="flex-1 text-center text-md font-semibold" aria-live="polite">
            {fmtLong(date)}
          </span>
          <IconButton icon={ChevronRight} label="Next day" size={32} onClick={() => setPlannerDate(addDays(date, 1))} />
          <Button size="sm" disabled={isToday} onClick={() => setPlannerDate(now.date)}>
            Today
          </Button>
        </div>

        <div ref={scrollRef} data-time-grid className="scroll-thin relative h-[520px] overflow-y-auto rr-12 bg-well well-ring">
          <div className="relative" style={{ height: (lastHour - firstHour) * HOUR_PX }}>
            {Array.from({ length: lastHour - firstHour }, (_, i) => (
              <div key={i} className="absolute inset-x-0 flex border-t border-line" style={{ top: i * HOUR_PX, height: HOUR_PX }}>
                <span className="tabular w-14 shrink-0 pt-1 pl-3 text-xs font-semibold text-muted">{minToTime((firstHour + i) * 60)}</span>
              </div>
            ))}
            {/* The line runs behind the blocks: across a title it would look crossed out. */}
            {nowTop !== null && <div className="absolute right-2 left-14 h-0.5 -translate-y-1/2 bg-accent" style={{ top: nowTop }} aria-hidden />}
            {placeBlocks(day).map((p) => (
              <DayBlock key={p.block.id} placed={p} hourPx={HOUR_PX} hours={hours} onOpen={(b) => setOpenId(b.id)} onMove={move} />
            ))}
            {nowTop !== null && (
              <div className="pointer-events-none absolute right-2 left-14 z-10 flex h-0 items-center justify-between" style={{ top: nowTop }} aria-hidden>
                <span className="size-2 -translate-x-1 rounded-full bg-accent" />
                <span className="tabular rounded-full bg-accent px-1.5 text-2xs font-bold text-on-accent">{now.time}</span>
              </div>
            )}
          </div>
        </div>
        <p id="time-grid-help" className="mt-3 text-xs font-semibold text-muted">
          Drag a block to a new time, or select it and press ↑ ↓. On a touch screen, hold it first.
        </p>
      </Card>

      <div className="flex min-w-0 flex-col gap-[var(--gap)]">
        <Card index={2}>
          <CardHeader title="The day" icon={ListOrdered} className="mb-1" />
          <p className="mb-3 text-xs font-semibold text-muted">
            {plural(day.length, "block")} · {fmtHoursShort(sum(day.map(blockMinutes)))} planned · {day.filter((b) => b.done).length} done
          </p>
          {day.length === 0 ? (
            <p className="py-6 text-center text-md text-muted">Nothing planned. Enjoy the space.</p>
          ) : (
            <ol className="relative flex flex-col">
              {day.length > 1 && <span className="absolute top-3 bottom-3 left-[63px] w-px bg-line-strong" aria-hidden />}
              {day.map((b) => {
                const current = b.id === currentId;
                return (
                  <li key={b.id} className="relative grid min-h-11 grid-cols-[52px_24px_minmax(0,1fr)_auto] items-center gap-x-1.5 py-1">
                    <time className={cn("tabular text-sm font-semibold", current ? "text-accent-text" : "text-muted")}>{b.start}</time>
                    <span className="grid place-items-center" aria-hidden>
                      <span className="size-2.5 rounded-full" style={{ background: areaColor(b.area), boxShadow: `0 0 0 3px color-mix(in srgb, ${areaColor(b.area)} 22%, transparent)` }} />
                    </span>
                    <button type="button" onClick={() => setOpenId(b.id)} className="-mx-1 min-w-0 rr-8 px-1 text-left leading-tight hover:bg-hover">
                      <span className={cn("block truncate text-base font-semibold", b.done && "text-muted line-through")}>{b.title}</span>
                      <span className="tabular text-xs text-muted">
                        {b.start}–{b.end} · {blockMinutes(b)} min
                      </span>
                    </button>
                    {current && <StatusBadge tone="solid">Now</StatusBadge>}
                  </li>
                );
              })}
            </ol>
          )}
        </Card>

        <Card index={3}>
          <CardHeader title="Events" icon={Sparkles} />
          {dayEvents.length === 0 ? (
            <p className="text-md text-muted">No events.</p>
          ) : (
            <ul className="flex flex-col">
              {dayEvents.map((e) => (
                <li key={e.id} className="flex h-10 items-center gap-3 border-b border-line last:border-b-0">
                  <span className="size-2 shrink-0 rounded-full" style={{ background: areaColor(e.area) }} aria-hidden />
                  <span className="tabular text-sm font-semibold text-muted">{e.time}</span>
                  <span className="ml-auto truncate text-md font-semibold">{e.title}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card index={4}>
          <CardHeader title="By area" icon={Shapes} />
          <ul className="flex flex-col">
            {byArea.map((r) => (
              <li key={r.area} className="flex h-10 items-center gap-3 border-b border-line last:border-b-0">
                <span className="size-2 rounded-full" style={{ background: areaColor(r.area) }} aria-hidden />
                <span className="text-md font-semibold">{AREA_LABEL[r.area]}</span>
                <span className="tabular ml-auto text-md font-bold">{fmtHoursShort(r.min)}</span>
              </li>
            ))}
            {byArea.length === 0 && <li className="text-md text-muted">Nothing yet.</li>}
          </ul>
        </Card>
      </div>

      {openBlock && <BlockDrawer block={openBlock} onClose={() => setOpenId(null)} />}
    </div>
  );
}
