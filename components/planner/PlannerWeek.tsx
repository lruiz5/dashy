"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, IconButton } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { usePageState } from "@/components/ui/Dialog";
import { useData, useNow } from "@/lib/data-store";
import { WEEKDAYS_SHORT, addDays, fmtShort, minToTime, parseKey, range, startOfWeek, timeToMin, weekday } from "@/lib/dates";
import { hoursFor, placeBlocks } from "@/lib/plan-layout";
import { blockMinutes, blocksOn } from "@/lib/selectors";
import { cn } from "@/lib/utils";
import { BlockDrawer } from "./BlockDrawer";
import { blockStyle } from "./block-style";

const USUAL_HOURS: [number, number] = [6, 22];
const HOUR_PX = 44;

export function PlannerWeek() {
  const { plan } = useData();
  const now = useNow();
  const thisWeek = startOfWeek(now.date);
  const [weekStart, setWeekStart] = useState(thisWeek);
  const [openId, setOpenId] = usePageState<string | null>(null);
  const days = range(weekStart, 7).map((date) => ({ date, blocks: blocksOn(plan, date) }));
  const [firstHour, lastHour] = hoursFor(days.flatMap((d) => d.blocks), USUAL_HOURS);
  const height = (lastHour - firstHour) * HOUR_PX;
  const everyTwoHours = Array.from({ length: Math.ceil((lastHour - firstHour) / 2) }, (_, i) => i * 2);
  const yOf = (minutes: number) => ((minutes - firstHour * 60) / 60) * HOUR_PX;
  const nowMin = timeToMin(now.time);
  const showNow = nowMin >= firstHour * 60 && nowMin <= lastHour * 60;
  const openBlock = plan.find((b) => b.id === openId);

  return (
    <Card index={1}>
      <CardHeader title="The week" icon={CalendarDays} />
      <div className="mb-3 flex items-center gap-2">
        <IconButton icon={ChevronLeft} label="Previous week" size={32} onClick={() => setWeekStart((w) => addDays(w, -7))} />
        <span className="flex-1 text-center text-md font-semibold" aria-live="polite">
          Week of {fmtShort(weekStart)}
        </span>
        <IconButton icon={ChevronRight} label="Next week" size={32} onClick={() => setWeekStart((w) => addDays(w, 7))} />
        <Button size="sm" disabled={weekStart === thisWeek} onClick={() => setWeekStart(thisWeek)}>
          Today
        </Button>
      </div>

      <div className="scroll-thin -mx-1 overflow-x-auto px-1 pb-1">
        <div className="grid min-w-[760px] grid-cols-[48px_repeat(7,minmax(0,1fr))] gap-x-1.5">
          <span />
          {days.map(({ date }) => (
            <Link
              key={date}
              href={`/planner/day#${date}`}
              aria-label={`Open ${fmtShort(date)}`}
              className={cn(
                "mb-2 flex flex-col items-center rr-10 py-1 leading-tight transition-colors",
                date === now.date ? "bg-accent text-on-accent" : "text-ink-2 hover:bg-hover",
              )}
            >
              <span className="text-2xs font-bold uppercase">{WEEKDAYS_SHORT[weekday(date)]}</span>
              <span className="tabular text-xl font-semibold">{parseKey(date).d}</span>
            </Link>
          ))}

          <div className="relative" style={{ height }}>
            {everyTwoHours.map((h) => (
              <span key={h} className="tabular absolute text-2xs font-semibold text-muted" style={{ top: h * HOUR_PX - 6 }}>
                {minToTime((firstHour + h) * 60)}
              </span>
            ))}
          </div>
          {days.map(({ date, blocks }) => (
            <div key={date} className="relative rr-10 bg-well well-ring" style={{ height }}>
              {everyTwoHours.map((h) => (
                <span key={h} className="absolute inset-x-0 border-t border-line" style={{ top: h * HOUR_PX }} aria-hidden />
              ))}
              {showNow && date === now.date && <span className="absolute inset-x-0 h-0.5 -translate-y-1/2 bg-accent" style={{ top: yOf(nowMin) }} aria-hidden />}
              {placeBlocks(blocks).map(({ block: b, col, cols }) => {
                const h = Math.max(20, (blockMinutes(b) / 60) * HOUR_PX - 3);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setOpenId(b.id)}
                    aria-label={`${b.title}, ${fmtShort(b.date)}, ${b.start} to ${b.end}${b.done ? ", done" : ""}`}
                    title={`${b.title} · ${b.start}–${b.end}`}
                    className={cn("absolute flex flex-col justify-start overflow-hidden rr-8 px-2 text-left hover:brightness-110", h > 24 ? "py-1" : "py-0.5", b.done && "opacity-75")}
                    style={{ top: yOf(timeToMin(b.start)) + 1, height: h, left: `calc(4px + (100% - 8px) * ${col / cols})`, width: `calc((100% - 8px) / ${cols} - ${cols > 1 ? 2 : 0}px)`, ...blockStyle(b.area, b.done) }}
                  >
                    <span className="block w-full truncate text-xs leading-tight font-semibold">{b.title}</span>
                    {h > 34 && <span className="tabular block text-2xs text-ink-2">{b.start}</span>}
                  </button>
                );
              })}
              {showNow && date === now.date && <span className="pointer-events-none absolute -left-1 size-2 -translate-y-1/2 rounded-full bg-accent" style={{ top: yOf(nowMin) }} aria-hidden />}
            </div>
          ))}
        </div>
      </div>
      {openBlock && <BlockDrawer block={openBlock} onClose={() => setOpenId(null)} />}
    </Card>
  );
}
