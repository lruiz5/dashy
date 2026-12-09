import type { Metadata } from "next";
import { GratitudeView } from "@/components/journal/GratitudeView";

export const metadata: Metadata = { title: "Gratitude" };

export default function GratitudePage() {
  return <GratitudeView />;
}
