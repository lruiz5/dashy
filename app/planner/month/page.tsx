import type { Metadata } from "next";
import { PlannerMonth } from "@/components/planner/PlannerMonth";

export const metadata: Metadata = { title: "Month" };

export default function PlannerMonthPage() {
  return <PlannerMonth />;
}
