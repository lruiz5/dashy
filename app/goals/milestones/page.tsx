import type { Metadata } from "next";
import { MilestonesView } from "@/components/goals/MilestonesView";

export const metadata: Metadata = { title: "Milestones" };

export default function MilestonesPage() {
  return <MilestonesView />;
}
