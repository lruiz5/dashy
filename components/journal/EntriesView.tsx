"use client";

import { Pencil, PenLine, Search, Sunrise, Trash2 } from "lucide-react";
import { useState } from "react";
import { ComposeButton } from "@/components/shell/ComposeButton";
import { useToast } from "@/components/shell/toast";
import { useShellUi } from "@/components/shell/ui";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Controls";
import { Dialog, DialogBody } from "@/components/ui/Dialog";
import { LevelBadge, SearchField } from "@/components/ui/Fields";
import { useData, useNow, useStore } from "@/lib/data-store";
import { fmtLong, fmtRelativeDay } from "@/lib/dates";
import type { JournalEntry } from "@/lib/types";
import { setHash, useHash } from "@/lib/use-hash";

export function EntriesView() {
  const { journal } = useData();
  const now = useNow();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  // The open entry is in the URL (/journal/entries#j1), so search and links can open it.
  const hash = useHash();
  const open = journal.find((e) => e.id === hash);

  const tags = [...new Set(journal.flatMap((e) => e.tags))].sort();
  const activeTag = tag && tags.includes(tag) ? tag : null;
  const term = query.trim().toLowerCase();
  const visible = journal.filter(
    (e) => (!activeTag || e.tags.includes(activeTag)) && (!term || [e.title, e.body, ...e.tags].some((text) => text.toLowerCase().includes(term))),
  );
  const wroteToday = journal.some((e) => e.date === now.date);

  return (
    <>
      <div className="glass rise-in mb-[var(--gap)] flex flex-wrap items-center gap-x-6 gap-y-2.5 rounded-card px-3 py-2.5" style={{ "--i": 1 } as React.CSSProperties}>
        <div className="min-w-0 flex-1 basis-[240px] tab:max-w-[340px]">
          <SearchField icon={Search} label="Search entries" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        {tags.length > 0 && (
          <div role="group" aria-label="Filter by tag" className="chip-row">
            <Chip active={!activeTag} onClick={() => setTag(null)}>
              All
            </Chip>
            {tags.map((t) => (
              <Chip key={t} active={activeTag === t} onClick={() => setTag(activeTag === t ? null : t)}>
                #{t}
              </Chip>
            ))}
          </div>
        )}
      </div>

      {!wroteToday && (
        <div className="glass rise-in mb-[var(--gap)] flex flex-wrap items-center gap-x-4 gap-y-3 rounded-card px-5 py-4" style={{ "--i": 2 } as React.CSSProperties}>
          <Sunrise size={26} strokeWidth={1.6} className="text-warn" aria-hidden />
          <div className="min-w-0 flex-1 basis-[200px]">
            <p className="text-lg font-semibold">Nothing written today yet</p>
            <p className="text-md text-ink-2">What is one thing you are looking forward to?</p>
          </div>
          <ComposeButton request={{ kind: "entry" }} icon={PenLine}>
            Write
          </ComposeButton>
        </div>
      )}

      {visible.length === 0 ? (
        <Card index={3} className="items-center py-14 text-center text-md text-muted">
          {journal.length === 0 ? "Your entries will show up here." : "No entries match that."}
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-[var(--gap)] tab:grid-cols-2 lap:grid-cols-3">
          {visible.map((e, i) => (
            <li key={e.id} className="glass rise-in min-w-0 rounded-card" style={{ "--i": 3 + i } as React.CSSProperties}>
              <button type="button" onClick={() => setHash(e.id)} className="flex size-full flex-col items-start rounded-card p-[var(--pad)] text-left transition-colors hover:bg-hover">
                <span className="flex w-full items-center justify-between gap-3">
                  <LevelBadge value={e.mood} />
                  <span className="text-xs font-semibold text-ink-2">{fmtRelativeDay(e.date, now.date)}</span>
                </span>
                <span className="max-w-full mt-3 text-xl leading-snug font-semibold">{e.title}</span>
                <span className="max-w-full mt-1.5 line-clamp-3 text-md leading-relaxed text-ink-2">{e.body}</span>
                {e.tags.length > 0 && <span className="max-w-full mt-auto pt-3 text-sm font-semibold text-accent-text">{e.tags.map((t) => `#${t}`).join("  ")}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && <EntryDrawer entry={open} onClose={() => setHash("")} />}
    </>
  );
}

function EntryDrawer({ entry: e, onClose }: { entry: JournalEntry; onClose: () => void }) {
  const store = useStore();
  const toast = useToast();
  const { compose } = useShellUi();
  return (
    <Dialog placement="right" title={e.title} subtitle={`${fmtLong(e.date)}, ${e.time}`} onClose={onClose}>
      <DialogBody className="py-4">
        <LevelBadge value={e.mood} />
        <p className="mt-4 text-lg leading-relaxed whitespace-pre-line text-ink">{e.body}</p>
        {e.tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
            {e.tags.map((t) => (
              <li key={t} className="rr-8 bg-accent-soft px-2.5 py-1 text-sm font-semibold text-accent-text">
                #{t}
              </li>
            ))}
          </ul>
        )}
      </DialogBody>
      <div className="flex justify-between gap-2 border-t border-line px-6 py-4">
        <Button
          variant="danger"
          icon={Trash2}
          onClick={() => {
            onClose();
            toast("Entry deleted", store.remove("journal", e.id));
          }}
        >
          Delete
        </Button>
        <Button
          icon={Pencil}
          onClick={() => {
            onClose();
            compose({ kind: "entry", id: e.id });
          }}
        >
          Edit
        </Button>
      </div>
    </Dialog>
  );
}
