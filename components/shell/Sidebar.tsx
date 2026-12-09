"use client";

import { ChevronRight, PanelLeftClose, PanelLeftOpen, Pause, Play, Timer } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useData } from "@/lib/data-store";
import { fmtTimer } from "@/lib/dates";
import { setAppearance, useAppearance } from "@/lib/use-appearance";
import { NAV, defaultHref, type NavSection } from "@/lib/nav";
import { cn, initialsOf } from "@/lib/utils";
import { Ring } from "@/components/ui/Progress";
import { Avatar, BrandMark } from "./Brand";
import { AccountMenu } from "./menus";
import { useTimer } from "./timer";

export function Sidebar() {
  const { user, goals } = useData();
  const openGoals = goals.filter((g) => g.kind === "daily" && !g.done).length;
  const pathname = usePathname();
  const { sidebar } = useAppearance();
  const collapsed = sidebar === "collapsed";
  const groups = [
    { id: "day", label: "Your day" },
    { id: "reflect", label: "Reflect" },
  ] as const;

  return (
    <aside className="shell__side glass flex-col gap-2.5 rounded-shell px-3 pt-4 pb-3" aria-label="Main">
      {/* Brand */}
      <div className="full-only flex items-center gap-2.5 px-1.5 pb-1">
        <Link href="/today" className="flex min-w-0 flex-1 items-center gap-2.5 rr-12">
          <BrandMark />
          <span className="min-w-0 leading-tight">
            <span className="block text-xl font-bold tracking-[-0.01em]">Dashy</span>
            <span className="block text-xs text-muted">Daily dashboard</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setAppearance({ sidebar: "collapsed" })}
          aria-label="Collapse sidebar"
          title="Collapse sidebar"
          className="grid size-8 place-items-center rr-9 bg-well text-ink-2 well-ring hover:bg-well-strong"
        >
          <PanelLeftClose size={16} aria-hidden />
        </button>
      </div>
      <div className="rail-only flex-col items-center gap-2 pb-1">
        <Link href="/today" aria-label="Dashy, go to Today" className="rr-12">
          <BrandMark />
        </Link>
        {collapsed && (
          <button
            type="button"
            onClick={() => setAppearance({ sidebar: "expanded" })}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="hidden size-8 place-items-center rr-9 bg-well text-ink-2 well-ring hover:bg-well-strong desk:grid"
          >
            <PanelLeftOpen size={16} aria-hidden />
          </button>
        )}
      </div>

      {/* Main nav */}
      <nav className="scroll-thin -mx-1 flex min-h-0 flex-1 flex-col overflow-y-auto px-1" aria-label="Sections">
        {groups.map((g) => (
          <div key={g.id} className="mb-2 flex flex-col gap-0.5">
            <span className="label-caps full-only px-3 pt-1 pb-1.5">{g.label}</span>
            <span className="rail-only mx-auto my-1.5 h-px w-8 bg-line" aria-hidden />
            {NAV.filter((s) => s.group === g.id).map((s) => (
              <NavItem key={s.id} section={s} active={pathname.startsWith(s.href)} count={s.id === "goals" ? openGoals : undefined} />
            ))}
          </div>
        ))}
        <div className="mt-auto flex flex-col gap-0.5 pt-2">
          {NAV.filter((s) => s.group === "system").map((s) => (
            <NavItem key={s.id} section={s} active={pathname.startsWith(s.href)} />
          ))}
        </div>
      </nav>

      <MiniTimer />

      {/* User */}
      <div className="full-only flex items-center gap-2.5 px-1.5 pt-0.5">
        <Avatar initials={initialsOf(user.name)} src={user.avatarUrl} online />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-md font-semibold">{user.name}</div>
          <div className="truncate text-xs text-muted">
            {[user.city, user.region].filter(Boolean).join(", ")}
          </div>
        </div>
        <AccountMenu trigger="switcher" />
      </div>
      <div className="rail-only justify-center">
        <AccountMenu trigger="rail" />
      </div>
    </aside>
  );
}

function NavItem({ section: s, active, count }: { section: NavSection; active: boolean; count?: number }) {
  const Icon = s.icon;
  return (
    <Link
      href={defaultHref(s)}
      aria-current={active ? "page" : undefined}
      className={cn(
        "side-item relative flex h-[42px] shrink-0 items-center gap-3 rr-12 px-3 text-md font-semibold transition-[background-color,color] duration-150",
        active ? "accent-glow bg-accent text-on-accent" : "text-ink-2 hover:bg-hover hover:text-ink",
      )}
    >
      <Icon size={18} strokeWidth={1.8} className="shrink-0" aria-hidden />
      <span className="full-only flex-1 truncate">{s.label}</span>
      {count !== undefined && count > 0 && (
        <>
          <span
            className={cn(
              "full-only grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-2xs font-bold",
              active ? "bg-black/15 text-on-accent" : "bg-well-strong text-ink",
            )}
          >
            {count}
          </span>
          <span className="rail-only absolute top-2 right-3 size-2 rounded-full bg-accent shadow-[0_0_0_2px_var(--solid)]" aria-hidden />
        </>
      )}
      {s.tabs && !count && <ChevronRight size={14} className={cn("full-only shrink-0", active ? "opacity-80" : "opacity-50")} aria-hidden />}
      <span className="rail-tip pop pointer-events-none absolute top-1/2 left-full z-50 ml-3 -translate-y-1/2 rr-8 px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-ink">
        {s.label}
      </span>
    </Link>
  );
}

function MiniTimer() {
  const t = useTimer();
  const status = t.running ? (t.mode === "focus" ? "Focusing" : "On a break") : "Ready to focus";
  const progress = 1 - t.secondsLeft / t.totalSeconds;
  return (
    <>
      <div className="full-only flex items-center gap-2.5 rr-14 bg-well p-2.5 well-ring">
        <Ring value={progress} size={34} stroke={3}>
          <Timer size={15} className="text-accent-text" aria-hidden />
        </Ring>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="text-xs font-semibold text-muted">{status}</div>
          <div className="tabular text-xl font-bold">{fmtTimer(t.secondsLeft)}</div>
        </div>
        <button
          type="button"
          onClick={t.toggle}
          aria-label={t.running ? "Pause the timer" : "Start the timer"}
          className="grid size-8 place-items-center rr-9 bg-well-strong text-ink-2 well-ring hover:text-ink"
        >
          {t.running ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
        </button>
      </div>
      <div className="rail-only justify-center">
        <button type="button" onClick={t.toggle} aria-label={t.running ? "Pause the timer" : "Start the timer"} className="rounded-full">
          <Ring value={progress} size={38} stroke={3}>
            {t.running ? <Pause size={14} aria-hidden /> : <Timer size={15} className="text-accent-text" aria-hidden />}
          </Ring>
        </button>
      </div>
    </>
  );
}
