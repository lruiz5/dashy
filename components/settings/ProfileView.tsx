"use client";

import { Sunrise, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/shell/toast";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { TextArea, TextField } from "@/components/ui/Fields";
import { useData, useStore } from "@/lib/data-store";
import type { UserProfile } from "@/lib/types";

export function ProfileView() {
  const { user } = useData();
  return (
    <div className="grid grid-cols-1 items-start gap-[var(--gap)] lap:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      {/* The key starts the form again when the saved profile changes, e.g. after a reset. */}
      <ProfileForm key={JSON.stringify(user)} user={user} />
      <Card index={2}>
        <CardHeader title="What the times do" icon={Sunrise} />
        <p className="text-md leading-relaxed text-ink-2">
          The line at the bottom of Today fills up between waking and bed time. They are also your{" "}
          <Link href="/settings/reminders" className="font-semibold text-accent-text hover:underline">
            quiet hours
          </Link>{" "}
          and the starting point when you log a night’s sleep.
        </p>
      </Card>
    </div>
  );
}

function ProfileForm({ user }: { user: UserProfile }) {
  const store = useStore();
  const toast = useToast();
  const [form, setForm] = useState(user);
  const [tried, setTried] = useState(false);
  const field = (key: "name" | "email" | "city" | "region" | "wake" | "bed" | "about") => ({
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const errors = {
    name: form.name.trim() ? "" : "Your name is used in the greeting.",
    email: /^\S+@\S+\.\S+$/.test(form.email.trim()) ? "" : "That does not look like an email address.",
    wake: form.wake ? "" : "Pick a time.",
    bed: !form.bed ? "Pick a time." : form.bed === form.wake ? "It has to differ from your wake time." : "",
  };
  const changed = JSON.stringify(form) !== JSON.stringify(user);

  return (
    <Card index={1}>
      <CardHeader title="You" icon={UserRound} />
      <form
        noValidate
        className="grid grid-cols-1 gap-4 tab:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (Object.values(errors).some(Boolean)) return;
          const trimmed = { ...form, name: form.name.trim(), email: form.email.trim(), city: form.city.trim(), region: form.region.trim(), about: form.about.trim() };
          store.update((d) => ({ ...d, user: trimmed }));
          toast("Profile saved");
        }}
      >
        <TextField label="Name" autoComplete="name" {...field("name")} error={tried ? errors.name : ""} />
        <TextField label="Email" type="email" autoComplete="email" {...field("email")} error={tried ? errors.email : ""} />
        <TextField label="City" autoComplete="address-level2" {...field("city")} hint="Shown under your name. The sample weather stays on Eureka." />
        <TextField label="State or region" autoComplete="address-level1" {...field("region")} />
        <TextField label="You wake up at" type="time" {...field("wake")} error={tried ? errors.wake : ""} />
        <TextField label="You go to bed at" type="time" {...field("bed")} error={tried ? errors.bed : ""} />
        <TextArea label="About you" optional className="tab:col-span-2" rows={3} {...field("about")} />
        <div className="tab:col-span-2">
          <Button type="submit" variant="primary" disabled={!changed}>
            Save profile
          </Button>
        </div>
      </form>
    </Card>
  );
}
