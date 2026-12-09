"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { HABIT_ICONS } from "@/components/habits/HabitIcon";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Controls";
import { Dialog, DialogBody, DialogFooter } from "@/components/ui/Dialog";
import { AreaPicker, ChoiceGroup, LevelPicker, TextArea, TextField } from "@/components/ui/Fields";
import { newId, useData, useNow, useStore } from "@/lib/data-store";
import { addDays, fmtShort, minToTime, startOfWeek, timeToMin } from "@/lib/dates";
import type { AreaId, GoalTarget, HabitIcon, Level } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useToast } from "./toast";
import { useShellUi, type ComposeRequest } from "./ui";

/** The one dialog for creating and editing goals, habits, plan blocks and journal entries. */
export function Composer() {
  const { composing, compose } = useShellUi();
  if (!composing) return null;
  const close = () => compose(null);
  switch (composing.kind) {
    case "goal":
      return <GoalForm request={composing} onClose={close} />;
    case "habit":
      return <HabitForm onClose={close} />;
    case "block":
      return <BlockForm request={composing} onClose={close} />;
    case "entry":
      return <EntryForm request={composing} onClose={close} />;
  }
}

type RequestOf<K extends ComposeRequest["kind"]> = Extract<ComposeRequest, { kind: K }>;

interface FormDialogProps {
  title: string;
  subtitle: string;
  submitLabel: string;
  onSubmit: () => void;
  onClose: () => void;
  children: ReactNode;
}

function FormDialog({ title, subtitle, submitLabel, onSubmit, onClose, children }: FormDialogProps) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };
  return (
    <Dialog title={title} subtitle={subtitle} onClose={onClose}>
      {/* noValidate: the forms show their own messages next to the field. */}
      <form onSubmit={submit} noValidate className="flex min-h-0 flex-col">
        <DialogBody className="flex flex-col gap-4">{children}</DialogBody>
        <DialogFooter>
          <Button onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {submitLabel}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}

/* ---- Goal or milestone ------------------------------------------------------------ */
const WHEN = [
  { value: "daily", label: "Today" },
  { value: "weekly", label: "This week" },
  { value: "milestone", label: "Milestone" },
] as const;

function GoalForm({ request, onClose }: { request: RequestOf<"goal">; onClose: () => void }) {
  const store = useStore();
  const now = useNow();
  const toast = useToast();
  const [title, setTitle] = useState("");
  const [when, setWhen] = useState(request.when ?? "daily");
  const [area, setArea] = useState<AreaId>("work");
  const [note, setNote] = useState("");
  const [total, setTotal] = useState("");
  const [unit, setUnit] = useState("");
  const [weekDue, setWeekDue] = useState(addDays(startOfWeek(now.date), 6));
  const [milestoneDue, setMilestoneDue] = useState(addDays(now.date, 90));
  const [tried, setTried] = useState(false);

  const due = when === "milestone" ? milestoneDue : weekDue;
  const amount = Number(total);
  const errors = {
    title: title.trim() ? "" : "Give it a name.",
    total: total.trim() === "" || (Number.isFinite(amount) && amount > 0) ? "" : "Use a number above 0.",
    due: when === "daily" || due >= now.date ? "" : "Pick today or a later day.",
  };

  const save = () => {
    setTried(true);
    if (errors.title || errors.total || errors.due) return;
    const base = { title: title.trim(), area, ...(note.trim() ? { note: note.trim() } : {}) };
    const target: GoalTarget | undefined = total.trim() ? { current: 0, total: amount, unit: unit.trim() || "steps" } : undefined;
    if (when === "milestone") {
      store.add("milestones", { id: newId("m"), ...base, due, target: target ?? { current: 0, total: 100, unit: "%", step: 5 } });
      toast("Milestone added");
    } else {
      store.add("goals", { id: newId("g"), ...base, kind: when, done: false, ...(when === "weekly" ? { due } : {}), ...(target ? { target } : {}) });
      toast(when === "daily" ? "Added to today’s goals" : "Added to this week’s goals");
    }
    onClose();
  };

  return (
    <FormDialog
      title={when === "milestone" ? "New milestone" : "New goal"}
      subtitle="One clear thing you can tell is finished."
      submitLabel={when === "milestone" ? "Add milestone" : "Add goal"}
      onSubmit={save}
      onClose={onClose}
    >
      <TextField label="Goal" data-autofocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Walk 8,000 steps" error={tried ? errors.title : ""} />
      <ChoiceGroup label="When">
        {WHEN.map((w) => (
          <Chip key={w.value} active={when === w.value} onClick={() => setWhen(w.value)}>
            {w.label}
          </Chip>
        ))}
      </ChoiceGroup>
      {when !== "daily" && (
        <TextField
          label="Due"
          type="date"
          min={now.date}
          value={due}
          onChange={(e) => (when === "milestone" ? setMilestoneDue : setWeekDue)(e.target.value)}
          error={tried ? errors.due : ""}
        />
      )}
      <AreaPicker value={area} onChange={setArea} />
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Target"
          optional
          inputMode="decimal"
          value={total}
          onChange={(e) => setTotal(e.target.value)}
          placeholder="8000"
          error={tried ? errors.total : ""}
          hint={when === "milestone" ? "Leave empty to track it in %." : "Leave empty for a single step."}
        />
        <TextField label="Unit" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="steps" />
      </div>
      <TextField label="Note" optional value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything that helps you start" />
    </FormDialog>
  );
}

/* ---- Habit ------------------------------------------------------------------------- */
function HabitForm({ onClose }: { onClose: () => void }) {
  const store = useStore();
  const toast = useToast();
  const [name, setName] = useState("");
  const [cue, setCue] = useState("");
  const [icon, setIcon] = useState<HabitIcon>("meditation");
  const [area, setArea] = useState<AreaId>("health");
  const [tried, setTried] = useState(false);

  const save = () => {
    setTried(true);
    if (!name.trim()) return;
    store.add("habits", { id: newId("h"), name: name.trim(), cue: cue.trim() || "Any time", area, icon, history: [false], bestRun: 0 });
    toast(`Tracking “${name.trim()}” from today`);
    onClose();
  };

  return (
    <FormDialog title="New habit" subtitle="Hook it onto something you do anyway." submitLabel="Start tracking" onSubmit={save} onClose={onClose}>
      <TextField label="Habit" data-autofocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Floss" error={tried && !name.trim() ? "Give it a name." : ""} />
      <TextField label="Cue" optional value={cue} onChange={(e) => setCue(e.target.value)} placeholder="Right after brushing" hint="When or where it happens." />
      <ChoiceGroup label="Icon">
        {(Object.keys(HABIT_ICONS) as HabitIcon[]).map((id) => {
          const { icon: Icon, label } = HABIT_ICONS[id];
          return (
            <button
              key={id}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={icon === id}
              onClick={() => setIcon(id)}
              className={cn("grid size-10 place-items-center rr-10 transition-colors", icon === id ? "bg-accent text-on-accent" : "bg-well text-ink-2 well-ring hover:bg-well-strong")}
            >
              <Icon size={18} aria-hidden />
            </button>
          );
        })}
      </ChoiceGroup>
      <AreaPicker value={area} onChange={setArea} />
    </FormDialog>
  );
}

/* ---- Plan block ---------------------------------------------------------------------- */
function BlockForm({ request, onClose }: { request: RequestOf<"block">; onClose: () => void }) {
  const store = useStore();
  const { plan } = useData();
  const now = useNow();
  const toast = useToast();
  const existing = plan.find((b) => b.id === request.id);
  const [title, setTitle] = useState(existing?.title ?? "");
  const [date, setDate] = useState(existing?.date ?? request.date ?? now.date);
  // A new block starts at the next full hour today, or at 9 on another day.
  const [start, setStart] = useState(
    existing?.start ?? request.start ?? ((request.date ?? now.date) === now.date ? minToTime(Math.min(22, Math.floor(timeToMin(now.time) / 60) + 1) * 60) : "09:00"),
  );
  const [end, setEnd] = useState(existing?.end ?? minToTime(Math.min(timeToMin(start) + 60, 23 * 60 + 45)));
  const [area, setArea] = useState<AreaId>(existing?.area ?? "work");
  const [tried, setTried] = useState(false);

  const errors = {
    title: title.trim() ? "" : "What is the block for?",
    date: date ? "" : "Pick a day.",
    end: start && end && end > start ? "" : "The end has to be after the start.",
  };

  const changeStart = (next: string) => {
    // Keep the length when the start moves.
    if (next && start && end > start) {
      const length = timeToMin(end) - timeToMin(start);
      setEnd(minToTime(Math.min(timeToMin(next) + length, 23 * 60 + 59)));
    }
    setStart(next);
  };

  const save = () => {
    setTried(true);
    if (errors.title || errors.date || errors.end) return;
    const block = { title: title.trim(), date, start, end, area };
    if (existing) store.patch("plan", existing.id, block);
    else store.add("plan", { id: newId("p"), ...block });
    toast(existing ? "Block updated" : `Planned for ${fmtShort(date)}, ${start}`);
    onClose();
  };

  return (
    <FormDialog
      title={existing ? "Edit block" : "Plan a block"}
      subtitle="Give it a start and an end, then protect it."
      submitLabel={existing ? "Save changes" : "Add to plan"}
      onSubmit={save}
      onClose={onClose}
    >
      <TextField label="What for?" data-autofocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Deep work: proposal" error={tried ? errors.title : ""} />
      <TextField label="Day" type="date" value={date} onChange={(e) => setDate(e.target.value)} error={tried ? errors.date : ""} />
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Starts" type="time" value={start} onChange={(e) => changeStart(e.target.value)} />
        <TextField label="Ends" type="time" value={end} onChange={(e) => setEnd(e.target.value)} error={tried ? errors.end : ""} />
      </div>
      <AreaPicker value={area} onChange={setArea} />
    </FormDialog>
  );
}

/* ---- Journal entry ---------------------------------------------------------------------- */
function EntryForm({ request, onClose }: { request: RequestOf<"entry">; onClose: () => void }) {
  const store = useStore();
  const { journal } = useData();
  const now = useNow();
  const toast = useToast();
  const existing = journal.find((e) => e.id === request.id);
  const [title, setTitle] = useState(existing?.title ?? "");
  const [body, setBody] = useState(existing?.body ?? "");
  const [mood, setMood] = useState<Level>(existing?.mood ?? 4);
  const [tags, setTags] = useState(existing?.tags.join(", ") ?? "");
  const [tried, setTried] = useState(false);

  const save = () => {
    setTried(true);
    if (!body.trim()) return;
    const entry = {
      title: title.trim() || fmtShort(existing?.date ?? now.date),
      body: body.trim(),
      mood,
      tags: [...new Set(tags.split(",").map(toTag).filter(Boolean))],
    };
    if (existing) store.patch("journal", existing.id, entry);
    else store.add("journal", { id: newId("j"), date: now.date, time: now.time, ...entry }, "start");
    toast(existing ? "Entry updated" : "Entry saved");
    onClose();
  };

  return (
    <FormDialog
      title={existing ? "Edit entry" : "New entry"}
      subtitle="Two honest lines are plenty."
      submitLabel={existing ? "Save changes" : "Add entry"}
      onSubmit={save}
      onClose={onClose}
    >
      <TextField label="Title" optional data-autofocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Something small that stuck" />
      <TextArea label="What happened?" rows={6} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Start anywhere…" error={tried && !body.trim() ? "Write a line first." : ""} />
      <LevelPicker label="Mood" value={mood} onChange={setMood} />
      <TextField label="Tags" optional value={tags} onChange={(e) => setTags(e.target.value)} placeholder="family, work" hint="Separate them with commas." />
    </FormDialog>
  );
}

/** "#Small Joys " → "small-joys" */
const toTag = (s: string) => s.trim().replace(/^#+/, "").trim().toLowerCase().replace(/\s+/g, "-");
