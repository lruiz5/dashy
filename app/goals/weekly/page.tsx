import type { Metadata } from "next";
import { GoalsView } from "@/components/goals/GoalsView";

export const metadata: Metadata = { title: "This week’s goals" };

export default function GoalsWeeklyPage() {
  return <GoalsView kind="weekly" />;
}
