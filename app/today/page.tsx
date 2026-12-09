import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import {
  CalendarCard,
  DailyGoalsCard,
  DayStrip,
  FocusCard,
  GreetingCard,
  HabitTrackerCard,
  PlanCard,
  QuoteCard,
  WaterCard,
} from "@/components/today/TodayCards";
import { getNow, getQuotes, getWeather } from "@/lib/api";
import { fmtLong, to12h } from "@/lib/dates";
import { PRESETS } from "@/lib/presets";

export const metadata: Metadata = { title: "Today" };

export default async function TodayPage() {
  const now = getNow();
  const [weather, quotes] = await Promise.all([getWeather(), getQuotes()]);
  const { hm, ampm } = to12h(now.time);

  return (
    <>
      <h1 className="sr-only">Today</h1>
      <div className="today-grid">
        {/* Clock */}
        <Card area="clock" index={0} className="justify-center">
          <div className="flex items-baseline gap-2">
            <span className="tabular font-heading text-[calc(60px*var(--text-scale))] leading-none font-semibold tracking-[-0.03em]">{hm}</span>
            <span className="text-xl font-semibold text-ink-2">{ampm}</span>
          </div>
          <p className="mt-3 text-lg font-semibold text-ink-2">{fmtLong(now.date)}</p>
        </Card>

        <GreetingCard index={1} weather={weather} />
        <QuoteCard index={2} quotes={quotes} />
        <CalendarCard index={3} />
        <DailyGoalsCard index={4} />
        <FocusCard index={5} />
        <HabitTrackerCard index={6} />
        <WaterCard index={7} />

        {/* Photo */}
        <Card area="photo" index={8} className="min-h-[220px] overflow-hidden !p-0">
          <div className="absolute inset-0 bg-[image:var(--photo-card)] bg-cover bg-center" aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" aria-hidden />
          <div className="relative mt-auto p-5">
            {/* Every preset has its own photo and caption; CSS shows the active one. */}
            {PRESETS.map((p) => (
              <div key={p.id} data-for-preset={p.id}>
                <span role="img" aria-label={p.card.alt} />
                <p className="font-heading text-3xl leading-snug font-semibold text-white">
                  {p.card.lines[0]}
                  <br />
                  {p.card.lines[1]}
                </p>
              </div>
            ))}
            <span className="mt-3 block h-[3px] w-11 rounded-full bg-accent" aria-hidden />
          </div>
        </Card>

        <PlanCard index={9} />
      </div>
      <DayStrip index={10} />
    </>
  );
}
