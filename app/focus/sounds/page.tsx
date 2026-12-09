import type { Metadata } from "next";
import { SoundsView } from "@/components/focus/SoundsView";

export const metadata: Metadata = { title: "Soundscapes" };

export default function SoundsPage() {
  return <SoundsView />;
}
