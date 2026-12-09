import type { Metadata } from "next";
import { WaterView } from "@/components/wellness/WaterView";

export const metadata: Metadata = { title: "Water" };

export default function WaterPage() {
  return <WaterView />;
}
