"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { NavSection } from "@/lib/nav";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  section: Pick<NavSection, "href" | "title" | "subtitle" | "tabs">;
  actions?: ReactNode;
  /** Optional count pill per tab slug. */
  counts?: Record<string, number>;
}

/** Glass page header (title, subtitle, actions) with a fused tab strip when the section has sub-pages. */
export function PageHeader({ section, actions, counts }: PageHeaderProps) {
  const pathname = usePathname();
  const hasTabs = !!section.tabs?.length;
  return (
    // The entrance animation goes on the glass parts, not this wrapper: an animated parent would stop them blurring the backdrop.
    <div className="mb-[var(--gap)]">
      <div className={cn("glass rise-in flex flex-wrap items-center gap-x-4 gap-y-3 px-5 pt-[18px] max-tab:flex-col max-tab:items-start", hasTabs ? "rounded-t-card pb-1.5" : "rounded-card pb-[18px]")}>
        <div className="min-w-0 flex-1 basis-[300px] max-tab:basis-auto max-tab:self-stretch">
          <h1 className="font-heading text-h1 leading-[1.05] font-semibold tracking-[-0.02em] max-tab:text-5xl">{section.title}</h1>
          {section.subtitle && <p className="mt-1.5 text-md text-muted">{section.subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {hasTabs && (
        <nav
          aria-label={`${section.title} views`}
          className="glass rise-in scroll-thin flex h-[42px] gap-1 overflow-x-auto rounded-b-card px-3 [box-shadow:inset_0_-1px_0_var(--edge),inset_1px_0_0_var(--edge),inset_-1px_0_0_var(--edge),var(--shadow)]"
        >
          {section.tabs!.map((t) => {
            const href = `${section.href}/${t.slug}`;
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={t.slug}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex shrink-0 items-center gap-1.5 px-3 text-md font-semibold transition-colors",
                  active ? "text-ink" : "text-muted hover:text-ink",
                )}
              >
                {t.label}
                {counts?.[t.slug] !== undefined && (
                  <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-well-strong px-1 text-2xs font-bold text-ink-2">
                    {counts[t.slug]}
                  </span>
                )}
                {active && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent" aria-hidden />}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
