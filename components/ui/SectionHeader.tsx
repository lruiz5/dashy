"use client";

import { CalendarDays, PenLine } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ComposeButton } from "@/components/shell/ComposeButton";
import { useData } from "@/lib/data-store";
import { NAV } from "@/lib/nav";
import { targetRatio } from "@/lib/selectors";
import type { AppData } from "@/lib/types";
import { usePlannerDate } from "@/lib/use-planner-date";
import { PageHeader } from "./PageHeader";

/** Header for a section from lib/nav.ts, with its tabs, main button and tab counts. */
export function SectionHeader({ id }: { id: string }) {
  const data = useData();
  const section = NAV.find((n) => n.id === id);
  if (!section) return null;
  return <PageHeader section={section} actions={ACTIONS[id]} counts={COUNTS[id]?.(data)} />;
}

/** Numbers next to the tab names: what is still open, or how many there are. */
const COUNTS: Record<string, (d: AppData) => Record<string, number>> = {
  goals: (d) => ({
    daily: d.goals.filter((g) => g.kind === "daily" && !g.done).length,
    weekly: d.goals.filter((g) => g.kind === "weekly" && !g.done).length,
    milestones: d.milestones.filter((m) => targetRatio(m.target) < 1).length,
  }),
  journal: (d) => ({ entries: d.journal.length }),
};

const ACTIONS: Record<string, ReactNode> = {
  focus: (
    <Link href="/planner/day" className="inline-flex h-10 items-center gap-2 rr-9 bg-well px-4 text-md font-semibold well-ring hover:bg-well-strong">
      <CalendarDays size={16} aria-hidden /> Today’s plan
    </Link>
  ),
  goals: <NewGoalButton />,
  habits: <ComposeButton request={{ kind: "habit" }}>New habit</ComposeButton>,
  planner: <NewBlockButton />,
  journal: (
    <ComposeButton request={{ kind: "entry" }} icon={PenLine}>
      New entry
    </ComposeButton>
  ),
};

/** Starts on the kind of goal the open tab shows. */
function NewGoalButton() {
  const tab = usePathname().split("/")[2];
  if (tab === "milestones") return <ComposeButton request={{ kind: "goal", when: "milestone" }}>New milestone</ComposeButton>;
  return <ComposeButton request={{ kind: "goal", when: tab === "weekly" ? "weekly" : "daily" }}>New goal</ComposeButton>;
}

/** Starts on the day that is open in the planner. */
function NewBlockButton() {
  const date = usePlannerDate();
  return <ComposeButton request={{ kind: "block", date }}>Plan a block</ComposeButton>;
}
