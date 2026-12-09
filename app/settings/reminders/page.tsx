import type { Metadata } from "next";
import { RemindersView } from "@/components/settings/RemindersView";

export const metadata: Metadata = { title: "Reminders" };

export default function RemindersPage() {
  return <RemindersView />;
}
