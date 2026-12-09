import type { Metadata } from "next";
import { DataView } from "@/components/settings/DataView";

export const metadata: Metadata = { title: "Data" };

export default function DataPage() {
  return <DataView />;
}
