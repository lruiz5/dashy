"use client";

import {
  Bell,
  CalendarPlus,
  Check,
  Droplet,
  Flame,
  Keyboard,
  LogOut,
  Monitor,
  Moon,
  NotebookPen,
  Palette,
  Plus,
  Repeat,
  Sun,
  Target,
  TrendingUp,
  UserRound,
  BedDouble,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { ThemeChoice } from "@/lib/appearance";
import { useData, useStore } from "@/lib/data-store";
import { setAppearance, useAppearance } from "@/lib/use-appearance";
import type { NotificationKind } from "@/lib/types";
import { cn, initialsOf } from "@/lib/utils";
import { Button, IconButton } from "@/components/ui/Button";
import { MenuDivider, MenuItem, MenuLabel, PopoverPanel, usePopover } from "@/components/ui/Popover";
import { Avatar } from "./Brand";
import { useToast } from "./toast";
import { useShellUi, type ComposeRequest } from "./ui";

/* ---- New ------------------------------------------------------------------------ */
export function NewMenu() {
  const [pop, popRef] = usePopover();
  const { compose } = useShellUi();
  const open = (request: ComposeRequest) => {
    pop.close();
    compose(request);
  };
  return (
    <div ref={popRef} className="relative">
      <Button
        variant="primary"
        icon={Plus}
        onClick={pop.toggle}
        aria-expanded={pop.open}
        aria-haspopup="menu"
        className="max-lap:w-10 max-lap:px-0 max-lap:[&>span]:sr-only"
      >
        <span>New</span>
      </Button>
      <PopoverPanel open={pop.open} label="Create new" className="w-52">
        <MenuLabel>New</MenuLabel>
        <MenuItem icon={<Target size={15} />} onSelect={() => open({ kind: "goal" })}>New goal</MenuItem>
        <MenuItem icon={<Repeat size={15} />} onSelect={() => open({ kind: "habit" })}>New habit</MenuItem>
        <MenuItem icon={<CalendarPlus size={15} />} onSelect={() => open({ kind: "block" })}>Plan a block</MenuItem>
        <MenuItem icon={<NotebookPen size={15} />} onSelect={() => open({ kind: "entry" })}>Journal entry</MenuItem>
      </PopoverPanel>
    </div>
  );
}

/* ---- Theme toggle ---------------------------------------------------------------- */
export function ThemeToggle() {
  const { resolved: theme } = useAppearance();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <IconButton
      icon={theme === "dark" ? Sun : Moon}
      label={`Switch to ${next} mode`}
      onClick={() => setAppearance({ theme: next }, { transition: true })}
    />
  );
}

/* ---- Notifications --------------------------------------------------------------- */
const KIND_ICON: Record<NotificationKind, { icon: typeof Bell; color: string }> = {
  streak: { icon: Flame, color: "var(--accent)" },
  sleep: { icon: BedDouble, color: "var(--accent-2)" },
  goal: { icon: Target, color: "var(--accent)" },
  water: { icon: Droplet, color: "var(--warn)" },
  review: { icon: TrendingUp, color: "var(--accent-2)" },
};

export function NotificationsMenu() {
  const [pop, popRef] = usePopover();
  const { notifications: list } = useData();
  const store = useStore();
  const router = useRouter();
  const unread = list.filter((n) => n.unread).length;
  return (
    <div ref={popRef} className="relative">
      <IconButton
        icon={Bell}
        label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        onClick={pop.toggle}
        aria-expanded={pop.open}
        badge={
          unread > 0 && (
            <span data-saved className="absolute -top-1 -right-1 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-accent px-1 text-2xs font-bold text-on-accent shadow-[0_0_0_2px_var(--solid)]">
              {unread}
            </span>
          )
        }
      />
      <PopoverPanel open={pop.open} role="dialog" label="Notifications" className="w-[min(400px,calc(100vw-24px))] p-0 max-tab:fixed max-tab:top-16 max-tab:right-3">
        <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
          <span className="text-lg font-semibold">Notifications</span>
          <button
            type="button"
            onClick={() => store.update((d) => ({ ...d, notifications: d.notifications.map((n) => ({ ...n, unread: false })) }))}
            className="text-sm font-semibold text-accent-text hover:underline disabled:opacity-50"
            disabled={!unread}
          >
            Mark all read
          </button>
        </div>
        <ul className="scroll-thin max-h-[420px] overflow-auto px-2 pb-2">
          {list.map((n) => {
            const { icon: Icon, color } = KIND_ICON[n.kind];
            return (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => {
                    store.patch("notifications", n.id, { unread: false });
                    pop.close();
                    router.push(n.href);
                  }}
                  className="flex w-full gap-3 rr-10 px-2 py-2.5 text-left hover:bg-hover"
                >
                <span
                  className="grid size-7 shrink-0 place-items-center rr-8"
                  style={{ background: `color-mix(in srgb, ${color} 18%, transparent)`, color }}
                >
                  <Icon size={14} aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-md font-semibold text-ink">
                    {n.title}
                    {n.unread && <span role="img" className="size-1.5 rounded-full bg-accent" aria-label="unread" />}
                  </span>
                  <span className="block text-sm text-ink-2">{n.body}</span>
                  <span className="block text-xs text-muted">{n.when}</span>
                </span>
                </button>
              </li>
            );
          })}
        </ul>
      </PopoverPanel>
    </div>
  );
}

/* ---- Account ---------------------------------------------------------------------- */
interface AccountMenuProps {
  /** "avatar" = topbar avatar button; "switcher" = sidebar ⇅ button (opens upward). */
  trigger: "avatar" | "switcher" | "rail";
}

export function AccountMenu({ trigger }: AccountMenuProps) {
  const [pop, popRef] = usePopover();
  const { user } = useData();
  const { setShortcutsOpen } = useShellUi();
  const { theme: choice } = useAppearance();
  const toast = useToast();
  const router = useRouter();
  const pickTheme = (t: ThemeChoice) => setAppearance({ theme: t }, { transition: true });
  const themes: { id: ThemeChoice; label: string; icon: typeof Sun }[] = [
    { id: "light", label: "Light", icon: Sun },
    { id: "dark", label: "Dark", icon: Moon },
    { id: "system", label: "Match system", icon: Monitor },
  ];
  const up = trigger !== "avatar";
  return (
    <div ref={popRef} className={cn("relative", trigger === "rail" && "flex justify-center")}>
      {trigger === "avatar" && (
        <button type="button" data-saved onClick={pop.toggle} aria-expanded={pop.open} aria-label={`${user.name}: account`} className="grid rounded-full">
          <Avatar initials={initialsOf(user.name)} src={user.avatarUrl} size={36} />
        </button>
      )}
      {trigger === "switcher" && (
        <button
          type="button"
          onClick={pop.toggle}
          aria-expanded={pop.open}
          aria-label={`${user.name}: account`}
          className="grid size-8 place-items-center rr-8 text-muted hover:bg-hover hover:text-ink"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
          </svg>
        </button>
      )}
      {trigger === "rail" && (
        <button type="button" onClick={pop.toggle} aria-expanded={pop.open} aria-label={`${user.name}: account`} className="grid rounded-full">
          <Avatar initials={initialsOf(user.name)} src={user.avatarUrl} size={36} online />
        </button>
      )}
      <PopoverPanel
        open={pop.open}
        label="Account"
        side={up ? "top" : "bottom"}
        align={up ? "left" : "right"}
        className={cn("w-60", trigger === "switcher" && "-left-44")}
      >
        <MenuLabel>
          {user.name} · {user.email}
        </MenuLabel>
        {themes.map((t) => (
          <MenuItem
            key={t.id}
            icon={<t.icon size={15} />}
            onSelect={() => pickTheme(t.id)}
            trailing={choice === t.id ? <Check size={14} className="text-accent-text" aria-label="selected" /> : undefined}
          >
            {t.label}
          </MenuItem>
        ))}
        <MenuDivider />
        <MenuItem icon={<UserRound size={15} />} onSelect={() => { pop.close(); router.push("/settings/profile"); }}>Profile</MenuItem>
        <MenuItem icon={<Palette size={15} />} onSelect={() => { pop.close(); router.push("/settings/appearance"); }}>Appearance</MenuItem>
        <MenuItem
          icon={<Keyboard size={15} />}
          onSelect={() => { pop.close(); setShortcutsOpen(true); }}
          trailing={<kbd className="rr-5 bg-well-strong px-1.5 text-2xs font-bold text-muted">?</kbd>}
        >
          Keyboard shortcuts
        </MenuItem>
        <MenuDivider />
        <MenuItem icon={<LogOut size={15} />} danger onSelect={() => { pop.close(); toast("This demo has no accounts, so there is nothing to sign out of"); }}>Sign out</MenuItem>
      </PopoverPanel>
    </div>
  );
}
