"use client";

import { Minus, Plus, Shapes, Target, Trash2 } from "lucide-react";
import { useState } from "react";
import { ComposeButton } from "@/components/shell/ComposeButton";
import { useToast } from "@/components/shell/toast";
import { IconButton } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Controls";
import { AreaFilter } from "@/components/ui/Fields";
import { ProgressBar, Ring } from "@/components/ui/Progress";
import { AreaTag } from "@/components/ui/StatusBadge";
import { useData, useNow, useStore } from "@/lib/data-store";
import { fmtDayMonth } from "@/lib/dates";
import { goalsByArea, goalsPercent, targetRatio } from "@/lib/selectors";
import type { AreaId, Goal } from "@/lib/types";
import { AREA_LABEL, areaColor, cn, plural } from "@/lib/utils";

const TEXT = {
  daily: { title: "Today’s goals", open: "still open today." },
  weekly: { title: "This week’s goals", open: "still open this week." },
};

/** Goals > Today and Goals > This week. */
export function GoalsView({ kind }: { kind: Goal["kind"] }) {
  const [filter, setFilter] = useState<AreaId | "all">("all");
  const goals = useData().goals.filter((g) => g.kind === kind);
  const visible = filter === "all" ? goals : goals.filter((g) => g.area === filter);
  const pct = goalsPercent(goals);
  const done = goals.filter((g) => g.done).length;
  const open = goals.length - done;

  return (
    <div className="grid grid-cols-1 items-start gap-[var(--gap)] lap:grid-cols-[340px_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-[var(--gap)]">
        <Card index={1} className="flex-row items-center gap-7">
          <Ring value={pct / 100} size={132} stroke={11} label={`${pct}% done`}>
            <div className="tabular font-heading text-3xl leading-none font-semibold">{pct}%</div>
            <div className="mt-0.5 text-xs font-semibold text-muted">done</div>
          </Ring>
          <div className="min-w-0">
            <div className="font-heading text-3xl font-semibold">
              {done} of {goals.length}
            </div>
            <p className="mt-0.5 text-md text-muted">{goals.length === 0 ? "Nothing here yet." : open === 0 ? "All done." : `${plural(open, "goal")} ${TEXT[kind].open}`}</p>
          </div>
        </Card>
        {goals.length > 0 && (
          <Card index={2}>
            <CardHeader title="By area" icon={Shapes} />
            <ul className="flex flex-col gap-3.5">
              {goalsByArea(goals).map((r) => (
                <li key={r.area} className="grid grid-cols-[92px_minmax(0,1fr)_44px] items-center gap-3">
                  <span className="flex items-center gap-2 text-md font-semibold">
                    <span className="size-2 rounded-full" style={{ background: areaColor(r.area) }} aria-hidden />
                    {AREA_LABEL[r.area]}
                  </span>
                  <ProgressBar value={r.pct / 100} label={`${AREA_LABEL[r.area]} goals done`} />
                  <span className="tabular text-right text-md font-semibold">{r.pct}%</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      <Card index={3}>
        <CardHeader
          title={TEXT[kind].title}
          icon={Target}
          action={
            <ComposeButton size="sm" request={{ kind: "goal", when: kind }}>
              Add goal
            </ComposeButton>
          }
        />
        <AreaFilter value={filter} onChange={setFilter} />
        <ul className="mt-2 flex flex-col">
          {visible.map((g) => (
            <GoalRow key={g.id} goal={g} />
          ))}
          {visible.length === 0 && <li className="py-10 text-center text-md text-muted">{goals.length === 0 ? "No goals yet. Add one to get going." : "No goals in this area."}</li>}
        </ul>
      </Card>
    </div>
  );
}

function GoalRow({ goal: g }: { goal: Goal }) {
  const store = useStore();
  const now = useNow();
  const toast = useToast();
  const late = !g.done && !!g.due && g.due < now.date;
  return (
    <li className="grid min-h-[58px] grid-cols-[22px_minmax(0,1fr)_28px] items-center gap-x-3 gap-y-2 border-b border-line py-2 last:border-b-0 tab:grid-cols-[22px_minmax(0,1fr)_190px_28px] lap:grid-cols-[22px_minmax(0,1fr)_220px_28px]">
      <Checkbox checked={g.done} onChange={(done) => store.patch("goals", g.id, { done })} label={g.title} />
      <div className="min-w-0 leading-tight">
        <div className={cn("text-base font-semibold", g.done && "text-muted line-through")}>{g.title}</div>
        <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1 text-xs text-muted">
          <AreaTag area={g.area} />
          {g.due && <span className={cn(late && "font-semibold text-bad")}>· due {fmtDayMonth(g.due)}</span>}
          {g.note && <span className="min-w-0 truncate">· {g.note}</span>}
        </div>
      </div>
      <div className="col-start-2 row-start-2 text-sm font-semibold text-muted tab:col-start-3 tab:row-start-1">
        {g.target && !g.done ? (
          <div className="flex flex-col gap-1.5">
            <ProgressBar value={targetRatio(g.target)} label={`${g.title} progress`} />
            <div className="flex items-center justify-between gap-2">
              <IconButton icon={Minus} look="small" size={28} label={`Take ${g.target.step ?? 1} off ${g.title}`} disabled={g.target.current <= 0} onClick={() => store.stepTarget("goals", g.id, -1)} />
              <span className="tabular truncate text-ink-2">
                {g.target.current} / {g.target.total} {g.target.unit}
              </span>
              <IconButton icon={Plus} look="small" size={28} label={`Add ${g.target.step ?? 1} to ${g.title}`} onClick={() => store.stepTarget("goals", g.id, 1)} />
            </div>
          </div>
        ) : (
          <span className="max-tab:hidden">{g.done ? "Done" : "One step"}</span>
        )}
      </div>
      <IconButton
        icon={Trash2}
        label={`Delete ${g.title}`}
        look="plain"
        className="col-start-3 row-start-1 tab:col-start-4"
        onClick={() => toast("Goal deleted", store.remove("goals", g.id))}
      />
    </li>
  );
}
