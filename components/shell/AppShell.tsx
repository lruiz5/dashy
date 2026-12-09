import type { ReactNode } from "react";
import { CommandPalette } from "./CommandPalette";
import { Composer } from "./Composer";
import { BottomTabs, MobileSheet } from "./MobileNav";
import { Shortcuts } from "./Shortcuts";
import { Sidebar } from "./Sidebar";
import { MobileTopbar, Topbar } from "./Topbar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="backdrop" aria-hidden>
        <div className="backdrop__dark" />
        <div className="backdrop__light" />
      </div>
      <a
        href="#main"
        className="sr-only z-[90] rr-10 bg-accent px-3 py-2 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div className="shell">
        <Sidebar />
        <div className="shell__main">
          <Topbar />
          <MobileTopbar />
          <main id="main" className="tab:pt-[18px] tab:pb-10">
            {children}
          </main>
        </div>
      </div>
      <BottomTabs />
      <MobileSheet />
      <CommandPalette />
      <Composer />
      <Shortcuts />
    </>
  );
}
