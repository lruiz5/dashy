"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, IconButton } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { useData, useNow } from "@/lib/data-store";
import { MONTHS, WEEKDAYS_SHORT, fmtShort, monthGrid, parseKey, weekday } from "@/lib/dates";
import type { AppData, AreaId, DateKey, TimeKey } from "@/lib/types";
import { areaColor, cn, plural } from "@/lib/utils";

interface DayItem {
  key: string;
  time: TimeKey;
  title: string;
  area: AreaId;
}

/** Events first, then plan blocks. An event that is also planned at the same time counts once. */
function itemsByDay({ events, plan }: AppData) {
  const map = new Map<DateKey, DayItem[]>();
  const add = (date: DateKey, item: DayItem) => {
    const list = map.get(date) ?? [];
    if (!list.some((x) => x.time === item.time && x.title === item.title)) map.set(date, [...list, item]);
  };
  const byTime = [...events].sort((a, b) => a.time.localeCompare(b.time));
  for (const e of byTime) add(e.date, { key: e.id, time: e.time, title: e.title, area: e.area });
  for (const b of [...plan].sort((a, b) => a.start.localeCompare(b.start))) add(b.date, { key: b.id, time: b.start, title: b.title, area: b.area });
  return map;
}

export function PlannerMonth() {
  const data = useData();
  const today = useNow().date;
  const current = parseKey(today);
  const [view, setView] = useState({ y: current.y, m: current.m });
  const items = itemsByDay(data);
  const days = monthGrid(view.y, view.m);
  const step = (by: 1 | -1) => setView(({ y, m }) => (m + by < 1 ? { y: y - 1, m: 12 } : m + by > 12 ? { y: y + 1, m: 1 } : { y, m: m + by }));
  const isThisMonth = view.y === current.y && view.m === current.m;

  return (
    <Card index={1}>
      <CardHeader
        title="The month"
        icon={CalendarDays}
        action={
          <Button size="sm" disabled={isThisMonth} onClick={() => setView({ y: current.y, m: current.m })}>
            Today
          </Button>
        }
      />
      <div className="mb-2 flex items-center justify-between">
        <IconButton icon={ChevronLeft} look="plain" size={32} label="Previous month" onClick={() => step(-1)} />
        <span className="text-md font-bold tracking-[0.1em] uppercase" aria-live="polite">
          {MONTHS[view.m - 1]} {view.y}
        </span>
        <IconButton icon={ChevronRight} look="plain" size={32} label="Next month" onClick={() => step(1)} />
      </div>

      <div className="grid grid-cols-7 gap-1 tab:gap-1.5">
        {days.slice(0, 7).map((d) => (
          <span key={d} className="label-caps pb-1 text-center" aria-hidden>
            {WEEKDAYS_SHORT[weekday(d)]}
          </span>
        ))}
        {days.map((date) => {
          const { d, m } = parseKey(date);
          const list = items.get(date) ?? [];
          const first = list[0];
          return (
            <Link
              key={date}
              href={`/planner/day#${date}`}
              aria-label={`${fmtShort(date)}: ${list.length ? plural(list.length, "thing") + " planned" : "nothing planned"}`}
              aria-current={date === today ? "date" : undefined}
              className={cn(
                "flex h-[62px] min-w-0 flex-col gap-1 rr-10 bg-well p-1 well-ring transition-colors hover:bg-well-strong tab:h-24 tab:p-1.5",
                m !== view.m && "opacity-50",
              )}
            >
              <span className={cn("tabular grid size-6 place-items-center rounded-full text-sm font-semibold tab:size-7 tab:text-md", date === today && "bg-accent text-on-accent")}>{d}</span>
              {first && (
                <>
                  {/* Phones: one dot per thing. Wider: the first one by name. */}
                  <span className="flex flex-wrap gap-[3px] px-1 tab:hidden">
                    {list.slice(0, 4).map((x) => (
                      <span key={x.key} className="size-1.5 rounded-full" style={{ background: areaColor(x.area) }} />
                    ))}
                  </span>
                  <span
                    className="truncate rr-6 px-1.5 py-0.5 text-2xs leading-4 font-semibold max-tab:hidden"
                    style={{ background: `color-mix(in srgb, ${areaColor(first.area)} 30%, transparent)`, boxShadow: `inset 2px 0 0 ${areaColor(first.area)}` }}
                  >
                    <span className="tabular font-medium text-ink-2">{first.time}</span> {first.title}
                  </span>
                  {list.length > 1 && <span className="px-1.5 text-2xs font-semibold text-ink-2 max-tab:hidden">+{list.length - 1} more</span>}
                </>
              )}
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
