import type { Metadata } from "next";
import { GuidesView } from "@/components/help/GuidesView";

export const metadata: Metadata = { title: "Guides" };

export default function GuidesPage() {
  return <GuidesView />;
}
