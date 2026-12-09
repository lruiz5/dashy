"use client";

import { MoonStar, Pencil, TrendingUp } from "lucide-react";
import { useState } from "react";
import { AreaTrend } from "@/components/charts/AreaTrend";
import { useToast } from "@/components/shell/toast";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ChartCard, LegendItem } from "@/components/ui/ChartCard";
import { Segmented } from "@/components/ui/Controls";
import { LEVELS, LevelPicker, TextField, levelLabel } from "@/components/ui/Fields";
import { KpiCard } from "@/components/ui/KpiCard";
import { useData, useNow, useStore } from "@/lib/data-store";
import { fmtDayMonth, fmtHours, fmtShort, hoursAsleep } from "@/lib/dates";
import { avg, lastDays } from "@/lib/selectors";
import type { Level } from "@/lib/types";

export function SleepView() {
  const { sleep, user } = useData();
  const now = useNow();
  const lastNight = sleep.find((n) => n.date === now.date);
  const week = lastDays(sleep, now.date, 7);
  const month = lastDays(sleep, now.date, 30);
  const average = (nights: typeof sleep) => (nights.length ? `${avg(nights.map((n) => n.hours)).toFixed(1)} h` : "–");

  return (
    <div className="grid grid-cols-1 items-start gap-[var(--gap)] lap:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]">
      <div className="grid grid-cols-1 min-w-0 gap-[var(--gap)] tab:grid-cols-2">
        <KpiCard index={1} icon={MoonStar} label="Last night" value={lastNight ? fmtHours(lastNight.hours) : "–"} hint={lastNight ? `${lastNight.bed} → ${lastNight.woke}` : "not logged yet"} />
        <KpiCard index={2} icon={TrendingUp} label="7-night average" value={average(week)} hint={`30 nights: ${average(month)}`} />
        {/* The key starts the form again when the saved night changes, e.g. after a reset. */}
        <LogNight
          key={`${lastNight?.bed}-${lastNight?.woke}-${lastNight?.rested}`}
          initial={{ bed: lastNight?.bed ?? user.bed, woke: lastNight?.woke ?? user.wake, rested: lastNight?.rested ?? null }}
        />
      </div>
      <ThirtyNights nights={month} />
    </div>
  );
}

function LogNight({ initial }: { initial: { bed: string; woke: string; rested: Level | null } }) {
  const store = useStore();
  const now = useNow();
  const toast = useToast();
  const [bed, setBed] = useState(initial.bed);
  const [woke, setWoke] = useState(initial.woke);
  const [rested, setRested] = useState(initial.rested);
  const [tried, setTried] = useState(false);
  const hours = bed && woke ? hoursAsleep(bed, woke) : 0;
  const timeError = !bed || !woke ? "Fill in both times." : hours === 0 || hours > 16 ? "Check the times: that is not one night." : "";

  return (
    <Card index={3} className="tab:col-span-2">
      <CardHeader title="Log last night" icon={Pencil} />
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (timeError || !rested) return;
          store.logSleep({ date: now.date, bed, woke, hours, rested });
          toast(`Saved: ${fmtHours(hours)}`);
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <TextField label="To bed" type="time" value={bed} onChange={(e) => setBed(e.target.value)} />
          <TextField label="Woke up" type="time" value={woke} onChange={(e) => setWoke(e.target.value)} />
        </div>
        <p className={tried && timeError ? "-mt-1.5 text-sm font-semibold text-bad" : "-mt-1.5 text-sm text-ink-2"} aria-live="polite">
          {timeError || (
            <>
              That is <b className="font-bold text-ink">{fmtHours(hours)}</b>.
            </>
          )}
        </p>
        <div>
          <LevelPicker label="How rested do you feel?" value={rested} onChange={setRested} />
          {tried && !rested && <p className="mt-1.5 text-xs font-semibold text-bad">Pick one.</p>}
        </div>
        <Button type="submit" variant="primary" className="w-full">
          Save
        </Button>
      </form>
    </Card>
  );
}

function ThirtyNights({ nights }: { nights: ReturnType<typeof useData>["sleep"] }) {
  const [show, setShow] = useState<"hours" | "rested">("hours");
  const best = nights.length ? nights.reduce((a, b) => (b[show] > a[show] ? b : a)) : null;
  const hours = nights.map((n) => n.hours);
  // Whole hours around the data, so the line uses the height of the chart.
  const low = Math.floor(Math.min(6, ...hours));
  const high = Math.ceil(Math.max(8, ...hours));

  return (
    <ChartCard
      index={4}
      title="Thirty nights"
      icon={MoonStar}
      action={
        <Segmented
          label="Show"
          value={show}
          onChange={setShow}
          options={[
            { value: "hours", label: "Hours" },
            { value: "rested", label: "Rested" },
          ]}
        />
      }
      footer={
        best && (
          <>
            <LegendItem color="var(--water)">{show === "hours" ? "Hours asleep" : "How rested you felt"}</LegendItem>
            <span>
              Best night: {fmtShort(best.date)} ({show === "hours" ? fmtHours(best.hours) : levelLabel(best.rested).toLowerCase()})
            </span>
          </>
        )
      }
    >
      {nights.length < 2 ? (
        <p className="py-16 text-center text-md text-muted">The chart starts after two logged nights.</p>
      ) : (
        <AreaTrend
          key={show}
          ariaLabel={show === "hours" ? "Hours asleep over the last thirty nights" : "How rested you felt over the last thirty nights"}
          color="var(--water)"
          height={290}
          labelEvery={5}
          yTicks={show === "hours" ? Array.from({ length: high - low + 1 }, (_, i) => low + i) : [1, 3, 5]}
          yFormat={show === "hours" ? (v) => `${v} h` : (v) => LEVELS[v - 1]?.label ?? ""}
          data={nights.map((n) => ({
            key: n.date,
            label: fmtDayMonth(n.date),
            value: n[show],
            tipValue: show === "hours" ? fmtHours(n.hours) : levelLabel(n.rested),
            tipLabel: `${fmtShort(n.date)} · ${n.bed} → ${n.woke}`,
          }))}
        />
      )}
    </ChartCard>
  );
}
