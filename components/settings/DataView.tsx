"use client";

import { Download, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { useToast } from "@/components/shell/toast";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { usePageState } from "@/components/ui/Dialog";
import { useData, useNow, useStore } from "@/lib/data-store";
import { downloadJson, downloadSessions } from "@/lib/export";

export function DataView() {
  const data = useData();
  const store = useStore();
  const now = useNow();
  const toast = useToast();
  const [confirming, setConfirming] = usePageState(false);

  return (
    <div className="grid grid-cols-1 items-start gap-[var(--gap)] lap:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card index={1}>
        <CardHeader title="Your data" icon={Download} className="mb-1" />
        <ul>
          <ExportRow title="Focus sessions" help={`${data.sessions.length} sessions, for a spreadsheet`}>
            <Button size="sm" icon={Download} aria-label="Download focus sessions as CSV" onClick={() => downloadSessions(`dashy-sessions-${now.date}.csv`, data.sessions)}>
              CSV
            </Button>
          </ExportRow>
          <ExportRow title="All of it" help="Goals, habits, plan, focus, wellness, journal, profile and reminders in one file">
            <Button size="sm" icon={Download} aria-label="Download everything as JSON" onClick={() => downloadJson(`dashy-${now.date}.json`, data)}>
              JSON
            </Button>
          </ExportRow>
        </ul>
        <p className="mt-2 text-sm text-muted">Dashy keeps your changes in this browser only. Clearing the browser’s site data clears them too.</p>
      </Card>

      <Card index={2}>
        <CardHeader title="Start over" icon={RotateCcw} />
        <p className="text-md leading-relaxed text-ink-2">Removes everything you added or changed and brings the sample data back. Your colours and other appearance settings stay.</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {confirming ? (
            <>
              <span className="mr-1 text-md font-semibold">Remove your changes?</span>
              <Button autoFocus onClick={() => setConfirming(false)}>
                Keep them
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  store.reset();
                  setConfirming(false);
                  toast("Back to the sample data");
                }}
              >
                Reset
              </Button>
            </>
          ) : (
            <Button icon={RotateCcw} onClick={() => setConfirming(true)}>
              Reset sample data
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

function ExportRow({ title, help, children }: { title: string; help: string; children: ReactNode }) {
  return (
    <li className="flex min-h-[68px] items-center gap-4 border-b border-line py-3">
      <div className="min-w-0 flex-1">
        <div className="text-base font-semibold">{title}</div>
        <div className="text-sm text-muted">{help}</div>
      </div>
      {children}
    </li>
  );
}
