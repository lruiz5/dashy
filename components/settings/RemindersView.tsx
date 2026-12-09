"use client";

import { Bell, Info, MoonStar } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Stepper } from "@/components/ui/Controls";
import { Switch } from "@/components/ui/Fields";
import { useData, useStore } from "@/lib/data-store";
import { minToTime, timeToMin } from "@/lib/dates";
import type { Reminders } from "@/lib/types";
import { clamp } from "@/lib/utils";

type Toggle = { [K in keyof Reminders]: Reminders[K] extends boolean ? K : never }[keyof Reminders];

export function RemindersView() {
  const { reminders: r, user } = useData();
  const store = useStore();
  const set = (patch: Partial<Reminders>) => store.update((d) => ({ ...d, reminders: { ...d.reminders, ...patch } }));
  const beforeBed = minToTime((timeToMin(user.bed) - 30 + 24 * 60) % (24 * 60));

  const row = (key: Toggle, title: string, help: string, extra?: ReactNode) => (
    <li className="flex min-h-[70px] flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-3 last:border-b-0">
      <div className="min-w-0 flex-1">
        <div className="text-base font-semibold">{title}</div>
        <div className="text-sm text-muted">{help}</div>
      </div>
      {extra}
      <Switch label={title} checked={r[key]} onChange={(on) => set({ [key]: on })} />
    </li>
  );

  return (
    <div className="grid grid-cols-1 items-start gap-[var(--gap)] lap:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card index={1}>
        <CardHeader title="Reminders" icon={Bell} className="mb-1" />
        <ul>
          {row(
            "water",
            "Drink water",
            "Counts from your last glass",
            r.water && (
              <Stepper
                boxed
                accentInc
                label="minutes between water reminders"
                value={`${r.waterEveryMin} min`}
                onDec={() => set({ waterEveryMin: clamp(r.waterEveryMin - 15, 15, 180) })}
                onInc={() => set({ waterEveryMin: clamp(r.waterEveryMin + 15, 15, 180) })}
              />
            ),
          )}
          {row("focusEnd", "Timer finished", "Two soft notes and a message when a round or break ends")}
          {row("habits", "Habits still open", "Once in the evening, at 19:00")}
          {row("reflection", "Write in the journal", `Half an hour before bed, at ${beforeBed}`)}
          {row("weeklyReview", "Look back at the week", "Mondays at 09:00, with a link to Insights")}
        </ul>
        <p className="mt-3 flex gap-2.5 rr-12 bg-well px-3.5 py-3 text-sm text-ink-2 well-ring">
          <Info size={16} className="mt-0.5 shrink-0 text-accent-text" aria-hidden />
          <span>
            The demo’s clock stands still at 07:05, so reminders with a set time never go off here. Your choices are saved, the timer sound works, and the water interval shows on Today.
          </span>
        </p>
      </Card>
      <Card index={2}>
        <CardHeader title="Quiet hours" icon={MoonStar} action={<Switch label="Quiet hours" checked={r.quietHours} onChange={(on) => set({ quietHours: on })} />} />
        <p className="text-md leading-relaxed text-ink-2">
          {r.quietHours ? (
            <>
              Nothing between <b className="tabular font-bold text-ink">{user.bed}</b> and <b className="tabular font-bold text-ink">{user.wake}</b>.
            </>
          ) : (
            "Off: reminders can come at any hour."
          )}{" "}
          The times come from{" "}
          <Link href="/settings/profile" className="font-semibold text-accent-text hover:underline">
            your profile
          </Link>
          .
        </p>
      </Card>
    </div>
  );
}
