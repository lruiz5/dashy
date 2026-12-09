import type { Metadata } from "next";
import { SleepView } from "@/components/wellness/SleepView";

export const metadata: Metadata = { title: "Sleep" };

export default function SleepPage() {
  return <SleepView />;
}
