"use client";

import { Plus, type LucideIcon } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/Button";
import { useShellUi, type ComposeRequest } from "./ui";

/** Primary button that opens the create dialog. */
export function ComposeButton({ request, icon = Plus, ...rest }: { request: ComposeRequest; icon?: LucideIcon } & Omit<ButtonProps, "icon">) {
  const { compose } = useShellUi();
  return <Button variant="primary" icon={icon} onClick={() => compose(request)} {...rest} />;
}

/** The small "+" in a card header on Today. */
export function ComposePlus({ request, label }: { request: ComposeRequest; label: string }) {
  const { compose } = useShellUi();
  return (
    <button type="button" aria-label={label} title={label} onClick={() => compose(request)} className="grid size-7 place-items-center rr-8 text-ink-2 hover:bg-hover hover:text-ink">
      <Plus size={16} aria-hidden />
    </button>
  );
}
