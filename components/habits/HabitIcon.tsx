import { BookOpen, Flower2, Footprints, GlassWater, Music, PenLine, PersonStanding, Salad, Smartphone, Sunrise, type LucideIcon } from "lucide-react";
import type { HabitIcon as HabitIconId } from "@/lib/types";

export const HABIT_ICONS: Record<HabitIconId, { icon: LucideIcon; label: string }> = {
  meditation: { icon: Flower2, label: "Flower" },
  stretch: { icon: PersonStanding, label: "Stretch" },
  walk: { icon: Footprints, label: "Steps" },
  reading: { icon: BookOpen, label: "Book" },
  writing: { icon: PenLine, label: "Pen" },
  screens: { icon: Smartphone, label: "Phone" },
  sunrise: { icon: Sunrise, label: "Sunrise" },
  water: { icon: GlassWater, label: "Glass" },
  food: { icon: Salad, label: "Meal" },
  music: { icon: Music, label: "Music" },
};

export function HabitIcon({ icon, size = 16, className }: { icon: HabitIconId; size?: number; className?: string }) {
  const Icon = HABIT_ICONS[icon].icon;
  return <Icon size={size} className={className} aria-hidden />;
}
