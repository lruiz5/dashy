import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = { title: "Wellness" };

export default function WellnessLayout({ children }: LayoutProps<"/wellness">) {
  return (
    <>
      <SectionHeader id="wellness" />
      {children}
    </>
  );
}
