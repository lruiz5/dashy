import type { Metadata } from "next";
import { EntriesView } from "@/components/journal/EntriesView";

export const metadata: Metadata = { title: "Journal" };

export default function EntriesPage() {
  return <EntriesView />;
}
