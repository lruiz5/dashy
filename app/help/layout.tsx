import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = { title: "Help" };

export default function HelpLayout({ children }: LayoutProps<"/help">) {
  return (
    <>
      <SectionHeader id="help" />
      {children}
    </>
  );
}
