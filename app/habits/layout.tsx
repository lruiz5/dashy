import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = { title: "Habits" };

export default function HabitsLayout({ children }: LayoutProps<"/habits">) {
  return (
    <>
      <SectionHeader id="habits" />
      {children}
    </>
  );
}
