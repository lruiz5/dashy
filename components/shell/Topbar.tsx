"use client";

import { ChevronRight, Menu, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useData, useNow } from "@/lib/data-store";
import { greetingFor } from "@/lib/dates";
import { sectionFor, tabFor } from "@/lib/nav";
import { firstNameOf } from "@/lib/utils";
import { IconButton } from "@/components/ui/Button";
import { Equalizer } from "@/components/ui/Equalizer";
import { BrandMark } from "./Brand";
import { AccountMenu, NewMenu, NotificationsMenu, ThemeToggle } from "./menus";
import { SOUNDS, useSound } from "./sound";
import { useShellUi } from "./ui";

/** Desktop / tablet top bar (≥761px). */
export function Topbar() {
  const { user } = useData();
  const greeting = greetingFor(useNow().time);
  const pathname = usePathname();
  const section = sectionFor(pathname);
  const tab = tabFor(pathname);
  const { setPaletteOpen } = useShellUi();

  return (
    <header className="glass sticky top-[var(--frame)] z-40 hidden h-[var(--topbar-h)] items-center gap-3 rounded-shell pr-3 pl-[18px] tab:flex">
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex min-w-0 items-center gap-1.5 text-md font-semibold text-muted">
          <li data-saved className="truncate">
            {greeting}, {firstNameOf(user.name)}
          </li>
          {section && (
            <>
              <ChevronRight size={13} className="shrink-0 opacity-60" aria-hidden />
              <li className="truncate">
                {tab ? (
                  <Link href={section.href} className="hover:text-ink">
                    {section.label}
                  </Link>
                ) : (
                  <span className="text-ink" aria-current="page">
                    {section.label}
                  </span>
                )}
              </li>
            </>
          )}
          {tab && (
            <>
              <ChevronRight size={13} className="shrink-0 opacity-60" aria-hidden />
              <li className="truncate text-ink" aria-current="page">
                {tab.label}
              </li>
            </>
          )}
        </ol>
      </nav>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          aria-label="Search goals, habits and plans"
          className="hidden h-10 w-[300px] items-center gap-2.5 rr-12 bg-well pr-2 pl-[13px] text-base text-muted well-ring transition-colors hover:bg-well-strong lap:flex"
        >
          <Search size={17} aria-hidden />
          <span className="flex-1 text-left">Search anything…</span>
          <kbd className="rr-6 bg-well-strong px-1.5 py-0.5 text-2xs font-bold text-ink-2 well-ring">⌘K</kbd>
        </button>
        <IconButton icon={Search} label="Search" onClick={() => setPaletteOpen(true)} className="lap:hidden" />
        <StopSound />
        <NewMenu />
        <ThemeToggle />
        <NotificationsMenu />
        <AccountMenu trigger="avatar" />
      </div>
    </header>
  );
}

/** Mobile app bar (<761px). */
export function MobileTopbar() {
  const pathname = usePathname();
  const section = sectionFor(pathname);
  const { setPaletteOpen, setSheetOpen } = useShellUi();
  return (
    <header className="glass sticky top-2.5 z-40 mb-3.5 flex h-14 items-center gap-2 rounded-card px-2 tab:hidden">
      <IconButton icon={Menu} label="Open menu" onClick={() => setSheetOpen(true)} />
      <Link href="/today" aria-label="Dashy, go to Today">
        <BrandMark size={36} />
      </Link>
      <span className="flex-1 truncate text-center text-xl font-semibold">{section?.label ?? "Dashy"}</span>
      <StopSound />
      <IconButton icon={Search} label="Search" onClick={() => setPaletteOpen(true)} />
      <NotificationsMenu />
    </header>
  );
}

/** Shown while a soundscape plays, so it can be stopped from any page. */
function StopSound() {
  const { playing, stop } = useSound();
  if (!playing) return null;
  const name = SOUNDS.find((s) => s.id === playing)?.name;
  return (
    <button
      type="button"
      onClick={stop}
      aria-label={`Stop ${name}`}
      title={`Stop ${name}`}
      className="grid size-10 shrink-0 place-items-center rr-11 bg-accent-soft text-accent-text well-ring hover:bg-well-strong"
    >
      <Equalizer />
    </button>
  );
}

