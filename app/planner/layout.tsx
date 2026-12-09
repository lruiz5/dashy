import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = { title: "Planner" };

export default function PlannerLayout({ children }: LayoutProps<"/planner">) {
  return (
    <>
      <SectionHeader id="planner" />
      {children}
    </>
  );
}
