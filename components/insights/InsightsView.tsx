"use client";

import { ArrowRight, BedDouble, Download, Flame, Sparkles, Target, Timer, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AreaTrend } from "@/components/charts/AreaTrend";
import { BarTrend } from "@/components/charts/BarTrend";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ChartCard, LegendItem } from "@/components/ui/ChartCard";
import { DateRangePicker, presetRange, type DateRange } from "@/components/ui/DateRangePicker";
import { KpiCard } from "@/components/ui/KpiCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProgressBar } from "@/components/ui/Progress";
import { fmtMinuteTick, minuteTicks } from "@/lib/chart-scales";
import { useData, useNow } from "@/lib/data-store";
import { WEEKDAYS_2, daysBetween, fmtDayMonth, fmtMinutes, fmtShort, weekday } from "@/lib/dates";
import { downloadCsv } from "@/lib/export";
import { NAV } from "@/lib/nav";
import { avg, dayMetrics, focusByArea, pctChange, sum } from "@/lib/selectors";
import { AREAS, AREA_LABEL, areaColor } from "@/lib/utils";

const SECTION = NAV.find((s) => s.id === "insights")!;

export function InsightsView() {
  const { sessions, habits, sleep, goals, focus } = useData();
  const today = useNow().date;
  const [range, setRange] = useState<DateRange>(() => presetRange("7d", today));

  const data = useMemo(() => {
    const n = range.days;
    // Previous period of equal length directly before the range.
    const span = daysBetween(range.start, today) + 1;
    const all = dayMetrics(today, Math.max(span, n) + n, sessions, habits, sleep);
    const endIdx = all.length - 1 - daysBetween(range.end, today);
    const curr = all.slice(endIdx - n + 1, endIdx + 1);
    const prev = all.slice(endIdx - 2 * n + 1, endIdx - n + 1);
    const inRange = sessions.filter((s) => s.date >= range.start && s.date <= range.end);
    const byArea = focusByArea(inRange);
    const best = curr.reduce((a, b) => (b.focusMin > a.focusMin ? b : a), curr[0]);
    const focusTotal = sum(curr.map((d) => d.focusMin));
    const focusPrev = sum(prev.map((d) => d.focusMin));
    const habitsAvg = Math.round(avg(curr.map((d) => d.habitsKeptPct)));
    const habitsPrev = Math.round(avg(prev.map((d) => d.habitsKeptPct)));
    const sleepAvg = avg(curr.map((d) => d.sleepH).filter(Boolean));
    const sleepPrev = avg(prev.map((d) => d.sleepH).filter(Boolean));
    const topArea = [...byArea.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    return { curr, prev, byArea, best, focusTotal, focusPrev, habitsAvg, habitsPrev, sleepAvg, sleepPrev, topArea };
  }, [range, today, sessions, habits, sleep]);

  const periodLabel = range.preset === "custom" ? "the period before" : `the ${range.days} days before`;
  const daily = goals.filter((g) => g.kind === "daily");
  const weekly = goals.filter((g) => g.kind === "weekly");
  const done = (list: typeof goals) => `${list.filter((g) => g.done).length} of ${list.length}`;
  const labelEvery = range.days > 20 ? 4 : range.days > 10 ? 2 : 1;
  const maxFocus = Math.max(...data.curr.map((d) => d.focusMin), focus.goalMin);
  const areaMax = Math.max(...AREAS.map((a) => data.byArea.get(a) ?? 0), 1);

  const exportCsv = () =>
    downloadCsv(
      `dashy-insights-${range.start}-to-${range.end}.csv`,
      ["date", "focus_minutes", "habits_kept_pct", "sleep_hours"],
      data.curr.map((d) => [d.date, d.focusMin, d.habitsKeptPct, d.sleepH]),
    );

  return (
    <>
      <PageHeader
        section={SECTION}
        actions={
          <>
            <DateRangePicker value={range} onChange={setRange} maxDate={today} />
            <Button icon={Download} onClick={exportCsv} size="md" className="h-[34px]">
              Export
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-[var(--gap)] lap:grid-cols-4">
        <KpiCard index={1} icon={Timer} label="Focus" value={fmtMinutes(data.focusTotal)} delta={pctChange(data.focusTotal, data.focusPrev)} hint={`vs ${periodLabel}`} />
        <KpiCard index={2} icon={Flame} label="Habits kept" value={`${data.habitsAvg}%`} delta={pctChange(data.habitsAvg, data.habitsPrev)} hint="vs before" />
        <KpiCard index={3} icon={Target} label="Weekly goals" value={done(weekly)} hint={`${done(daily)} done today`} />
        <KpiCard index={4} icon={BedDouble} label="Sleep" value={`${data.sleepAvg.toFixed(1)} h`} delta={pctChange(Math.round(data.sleepAvg * 10), Math.round(data.sleepPrev * 10))} hint="a night on average" />
      </div>

      <div className="glass rise-in my-[var(--gap)] flex items-start gap-3 rounded-card px-5 py-3.5 text-md text-ink-2" style={{ "--i": 5 } as React.CSSProperties}>
        <Sparkles size={16} className="mt-0.5 shrink-0 text-accent-text" aria-hidden />
        <p>
          <b className="text-ink">{fmtMinutes(data.focusTotal)}</b> of focus in {range.days} days
          {data.topArea && (
            <>
              , and <b className="text-ink">{AREA_LABEL[data.topArea].toLowerCase()}</b> took the biggest share
            </>
          )}
          .
          {data.best && data.best.focusMin > 0 && (
            <>
              {" "}
              Nothing beat <b className="text-ink">{fmtShort(data.best.date)}</b> ({fmtMinutes(data.best.focusMin)}).
            </>
          )}{" "}
          Habits held at <b className="text-ink">{data.habitsAvg}%</b>
          {data.sleepAvg > 0 && (
            <>
              , and a typical night was <b className="text-ink">{data.sleepAvg.toFixed(1)} h</b>
            </>
          )}
          .
        </p>
      </div>

      <div className="grid grid-cols-1 gap-[var(--gap)] lap:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <ChartCard index={6} title="Focus per day" icon={Timer}>
          <BarTrend
            ariaLabel={`Focus minutes per day, ${fmtDayMonth(range.start)} to ${fmtDayMonth(range.end)}`}
            data={data.curr.map((d) => ({
              key: d.date,
              label: range.days > 14 ? fmtDayMonth(d.date).split(" ")[0] : WEEKDAYS_2[weekday(d.date)],
              value: d.focusMin,
              tipValue: fmtMinutes(d.focusMin),
              tipLabel: fmtShort(d.date),
              highlight: d.date === today,
            }))}
            goal={focus.goalMin}
            yTicks={minuteTicks(maxFocus)}
            yFormat={fmtMinuteTick}
            height={236}
          />
        </ChartCard>

        <Card index={7}>
          <CardHeader title="Focus by area" icon={Target} />
          <ul className="flex flex-col gap-3">
            {[...AREAS]
              .sort((a, b) => (data.byArea.get(b) ?? 0) - (data.byArea.get(a) ?? 0))
              .map((a) => {
                const min = data.byArea.get(a) ?? 0;
                return (
                  <li key={a} className="grid grid-cols-[92px_minmax(0,1fr)_64px] items-center gap-3">
                    <span className="flex items-center gap-2 text-md font-semibold">
                      <span className="size-2 rounded-full" style={{ background: areaColor(a) }} aria-hidden />
                      {AREA_LABEL[a]}
                    </span>
                    <ProgressBar value={min / areaMax} label={`${AREA_LABEL[a]} focus share`} />
                    <span className="tabular text-right text-md font-semibold">{fmtMinutes(min)}</span>
                  </li>
                );
              })}
          </ul>
          <Link href="/focus/sessions" className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-accent-text hover:underline">
            Every session <ArrowRight size={14} aria-hidden />
          </Link>
        </Card>

        <ChartCard
          index={8}
          title="Habits kept per day"
          icon={TrendingUp}
          className="lap:col-span-2"
          footer={
            <span className="flex gap-4">
              <LegendItem color="var(--accent)">
                {range.preset === "custom" ? "This period" : `Last ${range.days} days`}
              </LegendItem>
              <LegendItem color="var(--muted)" dashed>
                The {range.days} before
              </LegendItem>
            </span>
          }
        >
          <AreaTrend
            ariaLabel="Share of habits kept per day, compared with the previous period"
            data={data.curr.map((d, i) => ({
              key: d.date,
              label: fmtDayMonth(d.date),
              value: d.habitsKeptPct,
              compare: data.prev[i]?.habitsKeptPct,
              tipValue: `${d.habitsKeptPct}%`,
              tipLabel: `${fmtDayMonth(d.date)} · before ${data.prev[i]?.habitsKeptPct ?? 0}%`,
            }))}
            yTicks={[0, 50, 100]}
            yFormat={(v) => `${v}%`}
            labelEvery={labelEvery}
            height={250}
          />
        </ChartCard>
      </div>
    </>
  );
}

