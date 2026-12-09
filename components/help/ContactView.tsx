"use client";

import { Inbox, Info, Mail, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/shell/toast";
import { Button, IconButton } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Controls";
import { ChoiceGroup, TextArea } from "@/components/ui/Fields";
import { newId, useData, useNow, useStore } from "@/lib/data-store";
import { fmtRelativeDay } from "@/lib/dates";

const TOPICS = ["A bug", "How something works", "A suggestion", "My data"];

export function ContactView() {
  const { messages } = useData();
  const store = useStore();
  const now = useNow();
  const toast = useToast();
  const [topic, setTopic] = useState(TOPICS[0]);
  const [body, setBody] = useState("");
  const [tried, setTried] = useState(false);

  return (
    <div className="grid grid-cols-1 items-start gap-[var(--gap)] lap:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card index={1}>
        <CardHeader title="Write to us" icon={Mail} />
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (!body.trim()) return;
            store.add("messages", { id: newId("msg"), date: now.date, time: now.time, topic, body: body.trim() }, "start");
            setBody("");
            setTried(false);
            toast("Saved in this browser");
          }}
        >
          <ChoiceGroup label="What is it about?">
            {TOPICS.map((t) => (
              <Chip key={t} active={topic === t} onClick={() => setTopic(t)}>
                {t}
              </Chip>
            ))}
          </ChoiceGroup>
          <TextArea label="Message" rows={6} value={body} onChange={(e) => setBody(e.target.value)} error={tried && !body.trim() ? "Write something first." : ""} />
          <p className="flex gap-2.5 rr-12 bg-well px-3.5 py-3 text-sm text-ink-2 well-ring">
            <Info size={16} className="mt-0.5 shrink-0 text-accent-text" aria-hidden />
            <span>This demo has no support inbox. Your message is kept in this browser and is not sent to anyone.</span>
          </p>
          <div>
            <Button type="submit" variant="primary" icon={Save}>
              Save message
            </Button>
          </div>
        </form>
      </Card>

      <Card index={2}>
        <CardHeader title="Your messages" icon={Inbox} />
        {messages.length === 0 ? (
          <div className="flex flex-col items-center gap-1.5 py-10 text-center">
            <span className="mb-2 grid size-12 place-items-center rr-14 bg-well text-ink-2 well-ring">
              <Inbox size={22} aria-hidden />
            </span>
            <p className="text-lg font-semibold">Nothing here yet</p>
            <p className="text-md text-muted">Messages you save are listed here.</p>
          </div>
        ) : (
          <ul className="flex flex-col">
            {messages.map((m) => (
              <li key={m.id} className="flex items-start gap-3 border-b border-line py-3 first:pt-0 last:border-b-0">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-muted">
                    {m.topic} · {fmtRelativeDay(m.date, now.date)}, {m.time}
                  </p>
                  <p className="mt-1 text-md leading-relaxed whitespace-pre-line">{m.body}</p>
                </div>
                <IconButton icon={Trash2} look="plain" label={`Delete message about ${m.topic.toLowerCase()}`} onClick={() => toast("Message deleted", store.remove("messages", m.id))} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
