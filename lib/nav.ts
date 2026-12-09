import {
  ChartLine,
  CircleHelp,
  Home,
  NotebookPen,
  CalendarDays,
  HeartPulse,
  Settings,
  SquareCheckBig,
  Target,
  Timer,
  type LucideIcon,
} from "lucide-react";

export interface NavTab {
  slug: string;
  label: string;
}

export interface NavSection {
  id: string;
  href: string;
  label: string;
  icon: LucideIcon;
  group: "day" | "reflect" | "system";
  title: string;
  subtitle: string;
  tabs?: NavTab[];
}

export const NAV: NavSection[] = [
  {
    id: "today", href: "/today", label: "Today", icon: Home, group: "day",
    title: "Today", subtitle: "",
  },
  {
    id: "focus", href: "/focus", label: "Focus", icon: Timer, group: "day",
    title: "Focus", subtitle: "Pick one thing and let the clock hold the rest.",
    tabs: [
      { slug: "timer", label: "Timer" },
      { slug: "sessions", label: "Sessions" },
      { slug: "sounds", label: "Soundscapes" },
    ],
  },
  {
    id: "goals", href: "/goals", label: "Goals", icon: Target, group: "day",
    title: "Goals", subtitle: "What today, this week and this season are for.",
    tabs: [
      { slug: "daily", label: "Today" },
      { slug: "weekly", label: "This week" },
      { slug: "milestones", label: "Milestones" },
    ],
  },
  {
    id: "habits", href: "/habits", label: "Habits", icon: SquareCheckBig, group: "day",
    title: "Habits", subtitle: "Repeat the small stuff until it runs itself.",
    tabs: [
      { slug: "tracker", label: "Tracker" },
      { slug: "streaks", label: "Streaks" },
      { slug: "year", label: "Year view" },
    ],
  },
  {
    id: "planner", href: "/planner", label: "Planner", icon: CalendarDays, group: "day",
    title: "Planner", subtitle: "Decide where the hours go before they go.",
    tabs: [
      { slug: "day", label: "Day" },
      { slug: "week", label: "Week" },
      { slug: "month", label: "Month" },
    ],
  },
  {
    id: "wellness", href: "/wellness", label: "Wellness", icon: HeartPulse, group: "reflect",
    title: "Wellness", subtitle: "How the body is doing while the mind is busy.",
    tabs: [
      { slug: "water", label: "Water" },
      { slug: "sleep", label: "Sleep" },
      { slug: "mood", label: "Mood" },
    ],
  },
  {
    id: "journal", href: "/journal", label: "Journal", icon: NotebookPen, group: "reflect",
    title: "Journal", subtitle: "Somewhere to put the day down.",
    tabs: [
      { slug: "entries", label: "Entries" },
      { slug: "gratitude", label: "Gratitude" },
    ],
  },
  {
    id: "insights", href: "/insights", label: "Insights", icon: ChartLine, group: "reflect",
    title: "Insights", subtitle: "What the last few weeks look like from above.",
  },
  {
    id: "settings", href: "/settings", label: "Settings", icon: Settings, group: "system",
    title: "Settings", subtitle: "Your details, your colours, your reminders.",
    tabs: [
      { slug: "profile", label: "Profile" },
      { slug: "appearance", label: "Appearance" },
      { slug: "reminders", label: "Reminders" },
      { slug: "data", label: "Data" },
    ],
  },
  {
    id: "help", href: "/help", label: "Help", icon: CircleHelp, group: "system",
    title: "Help", subtitle: "Short answers, every shortcut, and a place to leave a note.",
    tabs: [
      { slug: "guides", label: "Guides" },
      { slug: "contact", label: "Contact us" },
    ],
  },
];

export function sectionFor(pathname: string): NavSection | undefined {
  const seg = pathname.split("/")[1] ?? "";
  return NAV.find((s) => s.id === seg);
}

export function tabFor(pathname: string): NavTab | undefined {
  const [, sec, tab] = pathname.split("/");
  return NAV.find((s) => s.id === sec)?.tabs?.find((t) => t.slug === tab);
}

export function defaultHref(s: NavSection) {
  return s.tabs ? `${s.href}/${s.tabs[0].slug}` : s.href;
}
