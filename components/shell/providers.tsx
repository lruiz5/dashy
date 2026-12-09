"use client";

import type { ReactNode } from "react";
import type { AppData, Now } from "@/lib/types";
import { DataProvider } from "./DataProvider";
import { SoundProvider } from "./sound";
import { TimerProvider } from "./timer";
import { ToastProvider } from "./toast";
import { ShellUiProvider } from "./ui";

export function AppProviders({ data, now, children }: { data: AppData; now: Now; children: ReactNode }) {
  return (
    <DataProvider data={data} now={now}>
      <ToastProvider>
        <TimerProvider>
          <SoundProvider>
            <ShellUiProvider>{children}</ShellUiProvider>
          </SoundProvider>
        </TimerProvider>
      </ToastProvider>
    </DataProvider>
  );
}
