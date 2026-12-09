import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = { title: "Journal" };

export default function JournalLayout({ children }: LayoutProps<"/journal">) {
  return (
    <>
      <SectionHeader id="journal" />
      {children}
    </>
  );
}
