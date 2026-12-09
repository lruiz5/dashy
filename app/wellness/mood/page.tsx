import type { Metadata } from "next";
import { MoodView } from "@/components/wellness/MoodView";

export const metadata: Metadata = { title: "Mood" };

export default function MoodPage() {
  return <MoodView />;
}
