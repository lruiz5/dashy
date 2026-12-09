import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = { title: "Goals" };

export default function GoalsLayout({ children }: LayoutProps<"/goals">) {
  return (
    <>
      <SectionHeader id="goals" />
      {children}
    </>
  );
}
