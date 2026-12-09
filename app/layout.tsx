import type { Metadata, Viewport } from "next";
import { Newsreader, Urbanist } from "next/font/google";
import { AppShell } from "@/components/shell/AppShell";
import { AppProviders } from "@/components/shell/providers";
import { getAppData, getNow } from "@/lib/api";
import { APPEARANCE_SCRIPT } from "@/lib/appearance";
import { DEFAULT_PRESET, PRESET_CSS } from "@/lib/presets";
import { RESTORE_SCRIPT } from "@/lib/restore";
import "./globals.css";

const urbanist = Urbanist({
  variable: "--font-sans-face",
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
});

/** Optional heading font (Settings > Appearance). Only downloaded when it is switched on. */
const newsreader = Newsreader({
  variable: "--font-serif-face",
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: { default: "Dashy", template: "%s · Dashy" },
  description: "Your day at a glance: focus, goals, habits and plans.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0f1411" },
    { media: "(prefers-color-scheme: light)", color: "#d1dbd4" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const data = await getAppData();

  return (
    <html lang="en" data-theme="dark" data-preset={DEFAULT_PRESET} className={`${urbanist.variable} ${newsreader.variable}`} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: PRESET_CSS }} />
        {/* Run before first paint, so saved settings and data never flash in late. */}
        <script dangerouslySetInnerHTML={{ __html: APPEARANCE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: RESTORE_SCRIPT }} />
      </head>
      <body>
        <AppProviders data={data} now={getNow()}>
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}
