"use client";

import { ChartColumn, Download, ListChecks } from "lucide-react";
import { useMemo, useState } from "react";
import { BarTrend } from "@/components/charts/BarTrend";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ChartCard } from "@/components/ui/ChartCard";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { DateRangePicker, presetRange, type DateRange } from "@/components/ui/DateRangePicker";
import { AreaFilter } from "@/components/ui/Fields";
import { AreaTag } from "@/components/ui/StatusBadge";
import { fmtMinuteTick, minuteTicks } from "@/lib/chart-scales";
import { downloadSessions } from "@/lib/export";
import { useData, useNow } from "@/lib/data-store";
import { WEEKDAYS_2, fmtDayMonth, fmtMinutes, fmtShort, range as dayRange, weekday } from "@/lib/dates";
import { focusByDay, sum } from "@/lib/selectors";
import type { AreaId, FocusSession } from "@/lib/types";
import { areaColor } from "@/lib/utils";

export function SessionsView() {
  const { sessions, focus } = useData();
  const { goalMin } = focus;
  const today = useNow().date;
  const [range, setRange] = useState<DateRange>(() => presetRange("14d", today));
  const [area, setArea] = useState<AreaId | "all">("all");

  const inRange = useMemo(() => sessions.filter((s) => s.date >= range.start && s.date <= range.end), [sessions, range]);
  const days = useMemo(() => {
    const byDay = focusByDay(inRange);
    return dayRange(range.start, range.days).map((d) => ({ date: d, min: byDay.get(d) ?? 0 }));
  }, [inRange, range]);
  const total = sum(days.map((d) => d.min));
  const best = days.reduce((a, b) => (b.min > a.min ? b : a), days[0]);
  const rows = area === "all" ? inRange : inRange.filter((s) => s.area === area);

  const columns: Column<FocusSession>[] = [
    {
      key: "session",
      header: "Session",
      width: "auto",
      sortValue: (s) => `${s.date} ${s.start}`,
      render: (s) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="size-2 shrink-0 rounded-full" style={{ background: areaColor(s.area) }} aria-hidden />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-base font-semibold">{s.title}</div>
            <div className="text-xs text-muted">
              {fmtShort(s.date)} · {s.start}
            </div>
          </div>
        </div>
      ),
    },
    { key: "area", header: "Area", width: "120px", hideOnMobile: true, sortValue: (s) => s.area, render: (s) => <AreaTag area={s.area} /> },
    {
      key: "minutes",
      header: "Length",
      width: "84px",
      align: "right",
      sortValue: (s) => s.minutes,
      render: (s) => <span className="tabular text-base font-bold">{s.minutes} min</span>,
    },
  ];

  return (
    <div className="flex flex-col gap-[var(--gap)]">
      <ChartCard
        index={1}
        title="Minutes of focus"
        icon={ChartColumn}
        action={<DateRangePicker value={range} onChange={setRange} maxDate={today} presetsOnly />}
        subtitle={
          <>
            {fmtMinutes(total)} in {range.days} days
            {best?.min > 0 && ` · best day ${fmtShort(best.date)} (${fmtMinutes(best.min)})`} · goal line {goalMin} min
          </>
        }
      >
        <BarTrend
          ariaLabel={`Focus minutes per day over ${range.days} days`}
          data={days.map((d) => ({
            key: d.date,
            label: range.days > 14 ? fmtDayMonth(d.date).split(" ")[0] : WEEKDAYS_2[weekday(d.date)],
            value: d.min,
            tipValue: fmtMinutes(d.min),
            tipLabel: fmtShort(d.date),
            highlight: d.date === today,
          }))}
          goal={goalMin}
          yTicks={minuteTicks(Math.max(...days.map((d) => d.min), goalMin))}
          yFormat={fmtMinuteTick}
          height={200}
        />
      </ChartCard>

      <Card index={2}>
        <CardHeader
          title="Every session"
          icon={ListChecks}
          action={
            <Button
              size="sm"
              icon={Download}
              onClick={() => downloadSessions(`dashy-sessions-${range.start}-to-${range.end}.csv`, rows)}
            >
              Export CSV
            </Button>
          }
        />
        <div className="mb-3">
          <AreaFilter value={area} onChange={setArea} all="All areas" />
        </div>
        <DataTable
          caption="Focus sessions"
          columns={columns}
          rows={rows}
          getRowId={(s) => s.id}
          initialSort={{ key: "session", dir: "desc" }}
          pageSize={12}
          empty={<p className="py-8 text-center text-md text-muted">No sessions in this range.</p>}
        />
      </Card>
    </div>
  );
}
