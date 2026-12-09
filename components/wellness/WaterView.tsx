"use client";

import { ChartColumn, Droplet, Plus, Undo2 } from "lucide-react";
import { BarTrend } from "@/components/charts/BarTrend";
import { WaterGlasses } from "@/components/today/TodayCards";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ChartCard } from "@/components/ui/ChartCard";
import { Stepper } from "@/components/ui/Controls";
import { Ring } from "@/components/ui/Progress";
import { todaysGlasses, useData, useNow, useStore } from "@/lib/data-store";
import { WEEKDAYS_2, addDays, fmtShort, range, weekday } from "@/lib/dates";
import { clamp, plural } from "@/lib/utils";

export function WaterView() {
  const data = useData();
  const store = useStore();
  const now = useNow();
  const { goal, mlPerGlass, days } = data.water;
  const glasses = todaysGlasses(data, now);
  const left = goal - glasses;
  const byDate = new Map(days.map((d) => [d.date, d.glasses]));
  const twoWeeks = range(addDays(now.date, -13), 14).map((date) => ({ date, glasses: byDate.get(date) ?? 0 }));
  const met = twoWeeks.filter((d) => d.glasses >= goal).length;
  const top = Math.max(8, goal, ...twoWeeks.map((d) => d.glasses));
  const setGoal = (n: number) => store.update((d) => ({ ...d, water: { ...d.water, goal: clamp(n, 3, 16) } }));

  return (
    <div className="grid grid-cols-1 items-start gap-[var(--gap)] lap:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]">
      <Card index={1}>
        <CardHeader title="Today" icon={Droplet} />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <Ring value={glasses / goal} size={150} mobileSize={130} stroke={12} color="var(--water)" label={`${glasses} of ${goal} glasses`}>
            <div className="tabular font-heading text-5xl leading-none font-semibold">
              {glasses}
              <span className="text-lg font-semibold text-ink-2"> / {goal}</span>
            </div>
            <div className="mt-1 text-xs font-semibold text-ink-2">glasses</div>
          </Ring>
          <div className="min-w-0">
            <div className="tabular font-heading text-3xl font-semibold">{(glasses * mlPerGlass).toLocaleString("en-US")} ml</div>
            <p className="mt-0.5 text-md text-ink-2" aria-live="polite">
              {left > 0 ? `${plural(left, "glass", "glasses")} to your goal.` : "Goal met. Nicely done."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="primary" icon={Plus} onClick={() => store.setWater(glasses + 1)}>
                Add a glass
              </Button>
              <Button icon={Undo2} disabled={glasses === 0} onClick={() => store.setWater(glasses - 1)}>
                Undo
              </Button>
            </div>
          </div>
        </div>
        <WaterGlasses size="lg" glasses={glasses} goal={goal} onChange={store.setWater} className="mt-5 grid-cols-[repeat(auto-fill,minmax(54px,1fr))] gap-2" />
        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-md font-semibold">Daily goal</span>
          <Stepper boxed accentInc label="daily goal" value={plural(goal, "glass", "glasses")} onDec={() => setGoal(goal - 1)} onInc={() => setGoal(goal + 1)} />
        </div>
      </Card>

      <ChartCard index={2} title="Two weeks" icon={ChartColumn} subtitle={`You reached ${goal} glasses on ${met} of the last 14 days.`}>
        <BarTrend
          ariaLabel="Glasses of water per day over two weeks"
          color="var(--water)"
          goalColor="var(--water)"
          goal={goal}
          height={250}
          yTicks={Array.from({ length: Math.ceil(top / 2) + 1 }, (_, i) => i * 2)}
          data={twoWeeks.map((d) => ({
            key: d.date,
            label: WEEKDAYS_2[weekday(d.date)],
            value: d.glasses,
            tipValue: plural(d.glasses, "glass", "glasses"),
            tipLabel: fmtShort(d.date),
            highlight: d.date === now.date,
          }))}
        />
      </ChartCard>
    </div>
  );
}
