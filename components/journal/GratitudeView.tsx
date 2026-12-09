"use client";

import { Heart, Leaf, Plus, Sparkles, X } from "lucide-react";
import { useRef, useState } from "react";
import { useToast } from "@/components/shell/toast";
import { Button, IconButton } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { TextField } from "@/components/ui/Fields";
import { newId, useData, useNow, useStore } from "@/lib/data-store";
import { fmtRelativeDay } from "@/lib/dates";
import { cn } from "@/lib/utils";

const PER_DAY = 3;

export function GratitudeView() {
  const { gratitude } = useData();
  const store = useStore();
  const toast = useToast();
  const now = useNow();
  const [text, setText] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const today = gratitude.filter((g) => g.date === now.date).length;
  const days = [...new Set(gratitude.map((g) => g.date))].sort().reverse();

  return (
    <div className="grid grid-cols-1 items-start gap-[var(--gap)] lap:grid-cols-[minmax(0,10fr)_minmax(0,13fr)]">
      <Card index={1}>
        <CardHeader title="Three good things" icon={Sparkles} />
        <form
          ref={formRef}
          className="flex flex-col gap-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            store.add("gratitude", { id: newId("t"), date: now.date, time: now.time, text: text.trim() }, "start");
            setText("");
            formRef.current?.querySelector("input")?.focus();
          }}
        >
          <TextField label="What was good?" value={text} onChange={(e) => setText(e.target.value)} placeholder="The neighbour’s dog, as always" />
          <Button type="submit" variant="primary" icon={Plus} disabled={!text.trim()} className="w-full">
            Add
          </Button>
        </form>
        <div className="mt-4 flex items-center gap-3">
          <span className="flex gap-2" aria-hidden>
            {Array.from({ length: PER_DAY }, (_, i) => (
              <span key={i} className={cn("h-1.5 w-7 rounded-full transition-colors", i < today ? "bg-accent" : "bg-well-strong")} />
            ))}
          </span>
          <span className="text-md font-semibold text-ink-2" aria-live="polite">
            {today < PER_DAY ? `${today} of ${PER_DAY} today` : "All three for today"}
          </span>
        </div>
      </Card>

      <Card index={2}>
        <CardHeader title="The list" icon={Heart} className="mb-1" />
        {days.length === 0 && <p className="py-8 text-center text-md text-muted">Start with something small.</p>}
        {days.map((date) => (
          <section key={date} className="mt-2 first-of-type:mt-0">
            <h3 className="label-caps pt-1.5">{fmtRelativeDay(date, now.date)}</h3>
            <ul className="flex flex-col">
              {gratitude
                .filter((g) => g.date === date)
                .map((g) => (
                  <li key={g.id} className="flex min-h-11 items-center gap-3 border-b border-line py-1.5 last:border-b-0">
                    <Leaf size={15} className="shrink-0 text-accent-text" aria-hidden />
                    <span className="min-w-0 flex-1 text-base font-semibold">{g.text}</span>
                    <time className="tabular shrink-0 text-xs text-ink-2">{g.time}</time>
                    <IconButton icon={X} look="plain" label={`Delete “${g.text}”`} onClick={() => toast("Deleted", store.remove("gratitude", g.id))} />
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </Card>
    </div>
  );
}
