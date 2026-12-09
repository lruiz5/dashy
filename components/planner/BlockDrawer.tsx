"use client";

import { Check, Pencil, RotateCcw, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { useToast } from "@/components/shell/toast";
import { useShellUi } from "@/components/shell/ui";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogBody } from "@/components/ui/Dialog";
import { useStore } from "@/lib/data-store";
import { fmtMinutes, fmtShort } from "@/lib/dates";
import { blockMinutes } from "@/lib/selectors";
import type { PlanBlock } from "@/lib/types";
import { AREA_LABEL, areaColor } from "@/lib/utils";

/** Details of one plan block, with what you can do to it. */
export function BlockDrawer({ block: b, onClose }: { block: PlanBlock; onClose: () => void }) {
  const store = useStore();
  const { compose } = useShellUi();
  const toast = useToast();
  return (
    <Dialog placement="right" title={b.title} subtitle={`${b.start}–${b.end}`} onClose={onClose}>
      <DialogBody className="py-3">
        <dl>
          <Row label="When">
            {fmtShort(b.date)} · {b.start}–{b.end}
          </Row>
          <Row label="Length">{fmtMinutes(blockMinutes(b))}</Row>
          <Row label="Area">
            <span className="inline-flex items-center gap-2.5">
              <span className="size-2 rounded-full" style={{ background: areaColor(b.area) }} aria-hidden />
              {AREA_LABEL[b.area]}
            </span>
          </Row>
          <Row label="Status">{b.done ? "Done" : "Planned"}</Row>
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            icon={Pencil}
            onClick={() => {
              onClose();
              compose({ kind: "block", id: b.id });
            }}
          >
            Edit
          </Button>
          <Button
            icon={Trash2}
            onClick={() => {
              onClose();
              toast("Block removed", store.remove("plan", b.id));
            }}
          >
            Remove
          </Button>
          <Button
            data-autofocus
            variant={b.done ? "secondary" : "primary"}
            icon={b.done ? RotateCcw : Check}
            onClick={() => {
              store.patch("plan", b.id, { done: !b.done });
              onClose();
            }}
          >
            {b.done ? "Not done yet" : "Mark done"}
          </Button>
        </div>
      </DialogBody>
    </Dialog>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[54px] items-center justify-between gap-4 border-b border-line text-md font-semibold">
      <dt className="text-ink-2">{label}</dt>
      <dd className="tabular text-right">{children}</dd>
    </div>
  );
}
