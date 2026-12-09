"use client";

import { Activity, Smile, StickyNote } from "lucide-react";
import { useState } from "react";
import { AreaTrend } from "@/components/charts/AreaTrend";
import { useToast } from "@/components/shell/toast";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ChartCard } from "@/components/ui/ChartCard";
import { LEVELS, LevelBadge, LevelPicker, TextField, levelLabel } from "@/components/ui/Fields";
import { useData, useNow, useStore } from "@/lib/data-store";
import { fmtDayMonth, fmtRelativeDay, fmtShort } from "@/lib/dates";
import { avg, lastDays } from "@/lib/selectors";
import type { MoodDay } from "@/lib/types";
import { plural } from "@/lib/utils";

const NOTES_SHOWN = 8;

export function MoodView() {
  const { mood } = useData();
  const now = useNow();
  const today = mood.find((m) => m.date === now.date);
  const month = lastDays(mood, now.date, 30);
  const good = month.filter((m) => m.level >= 4).length;
  const notes = mood.filter((m) => m.note).slice(-NOTES_SHOWN).reverse();

  return (
    <div className="grid grid-cols-1 items-start gap-[var(--gap)] lap:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]">
      <Card index={1}>
        <CardHeader title="How are you today?" icon={Smile} />
        <LogMood key={today ? `${today.level}-${today.note}` : "new"} today={today} />
        <dl className="mt-4 grid grid-cols-1 gap-2 tab:grid-cols-3">
          <Stat label="30-day average" value={month.length ? `${avg(month.map((m) => m.level)).toFixed(1)} / 5` : "–"} />
          <Stat label="Good or great" value={month.length ? `${Math.round((good / month.length) * 100)}%` : "–"} />
          <Stat label="Logged" value={plural(month.length, "day")} />
        </dl>
      </Card>

      <div className="flex min-w-0 flex-col gap-[var(--gap)]">
        <ChartCard index={2} title="Thirty days" icon={Activity}>
          {month.length < 2 ? (
            <p className="py-16 text-center text-md text-muted">The chart starts after two logged days.</p>
          ) : (
            <AreaTrend
              ariaLabel="Mood per day over the last thirty days, from low to great"
              height={240}
              labelEvery={5}
              yTicks={[1, 3, 5]}
              yFormat={(v) => LEVELS[v - 1]?.label ?? ""}
              data={month.map((m) => ({ key: m.date, label: fmtDayMonth(m.date), value: m.level, tipValue: levelLabel(m.level), tipLabel: fmtShort(m.date) }))}
            />
          )}
        </ChartCard>

        <Card index={3}>
          <CardHeader title="Notes" icon={StickyNote} />
          {notes.length === 0 ? (
            <p className="py-6 text-center text-md text-muted">Lines you add to a mood show up here.</p>
          ) : (
            <ul className="flex flex-col">
              {notes.map((m) => (
                <li key={m.date} className="grid min-h-[46px] grid-cols-[76px_minmax(0,1fr)] items-center gap-x-3 border-b border-line py-2 last:border-b-0 tab:grid-cols-[76px_minmax(0,1fr)_auto]">
                  <LevelBadge value={m.level} />
                  <span className="min-w-0 text-md font-semibold">{m.note}</span>
                  <span className="text-xs text-muted max-tab:col-start-2">{fmtRelativeDay(m.date, now.date)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function LogMood({ today }: { today?: MoodDay }) {
  const store = useStore();
  const toast = useToast();
  const [level, setLevel] = useState(today?.level ?? null);
  const [note, setNote] = useState(today?.note ?? "");
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!level) return;
        store.logMood(level, note.trim());
        toast(today ? "Today’s mood updated" : "Mood logged");
      }}
    >
      <LevelPicker label="Your mood today" hideLabel value={level} onChange={setLevel} />
      <TextField label="One line about it" optional value={note} onChange={(e) => setNote(e.target.value)} placeholder="Foggy walk, clear head" />
      <Button type="submit" variant="primary" disabled={!level} className="w-full">
        {today ? "Update" : "Log mood"}
      </Button>
    </form>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rr-12 bg-well px-3 py-2.5 well-ring">
      <dt className="text-xs font-semibold text-muted">{label}</dt>
      <dd className="tabular mt-0.5 text-xl font-semibold">{value}</dd>
    </div>
  );
}
