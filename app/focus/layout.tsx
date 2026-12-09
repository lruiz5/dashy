import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = { title: "Focus" };

export default function FocusLayout({ children }: LayoutProps<"/focus">) {
  return (
    <>
      <SectionHeader id="focus" />
      {children}
    </>
  );
}
