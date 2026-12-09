import { ComposeButton } from "@/components/shell/ComposeButton";
import { Card } from "@/components/ui/Card";

export function NoHabits() {
  return (
    <Card index={1} className="items-center gap-4 py-14 text-center">
      <p className="text-md text-muted">No habits yet. Start with one that takes two minutes.</p>
      <ComposeButton request={{ kind: "habit" }}>New habit</ComposeButton>
    </Card>
  );
}
