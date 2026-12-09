"use client";

import { Eye, Info, Play, RotateCcw, SlidersHorizontal, Undo2 } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { useToast } from "@/components/shell/toast";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Chip, ColorField, Segmented, Slider } from "@/components/ui/Controls";
import { ProgressBar } from "@/components/ui/Progress";
import { colorsOf, DEFAULT_APPEARANCE, LIMITS, type Appearance } from "@/lib/appearance";
import { presetById, presetImage, PRESETS, type PresetColors, type PresetId } from "@/lib/presets";
import { setAppearance, useAppearance } from "@/lib/use-appearance";
import { cn } from "@/lib/utils";

const COLOR_ROWS: { key: keyof PresetColors; label: string; help: string }[] = [
  { key: "primary", label: "Primary", help: "Buttons, the active page, main chart colour" },
  { key: "secondary", label: "Secondary", help: "Goal lines, second chart colour" },
  { key: "tint", label: "Tint", help: "The hue of cards and text, always kept soft" },
];

export function AppearanceView() {
  const a = useAppearance();
  const toast = useToast();
  const preset = presetById(a.preset);
  const colors = colorsOf(a);
  const customised = Object.keys(a.custom).length > 0;
  const set = <K extends keyof Appearance>(key: K, value: Appearance[K]) => setAppearance({ [key]: value });

  const pickPreset = (id: PresetId) => {
    setAppearance({ preset: id, custom: {} }, { transition: true });
    toast(`${presetById(id).name} preset`);
  };
  const setColor = (key: keyof PresetColors, hex: string) => {
    const custom = { ...a.custom, [key]: hex };
    if (hex === preset[key]) delete custom[key];
    setAppearance({ custom });
  };
  const reset = () => {
    setAppearance({ ...DEFAULT_APPEARANCE, sidebar: a.sidebar }, { transition: true });
    toast("Back to the default look");
  };

  return (
    <div className="grid grid-cols-1 items-start gap-[var(--gap)] lap:grid-cols-[minmax(0,1fr)_300px]">
      <Card index={1}>
        <CardHeader title="Appearance" icon={SlidersHorizontal} />

        <Row label="Theme" help="System follows your device">
          <Segmented
            tone="accent"
            label="Theme"
            value={a.theme}
            onChange={(theme) => setAppearance({ theme }, { transition: true })}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
              { value: "system", label: "System" },
            ]}
          />
        </Row>

        <fieldset className="border-b border-line py-3.5">
          <legend className="float-left w-full text-base font-semibold">Colour preset</legend>
          <p className="clear-both text-xs text-muted">Colours taken from a photo, with its own backdrop for light and dark</p>
          <div className="mt-3 grid grid-cols-2 gap-2.5 tab:grid-cols-3 desk:grid-cols-5">
            {PRESETS.map((p) => (
              <PresetOption key={p.id} id={p.id} checked={a.preset === p.id} onPick={() => pickPreset(p.id)} theme={a.resolved} />
            ))}
          </div>
        </fieldset>

        {COLOR_ROWS.map((r) => (
          <Row key={r.key} label={r.label} help={r.help}>
            <ColorField label={r.label} value={colors[r.key]} onChange={(hex) => setColor(r.key, hex)} />
          </Row>
        ))}
        {customised && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-3 text-sm text-muted">
            You changed {preset.name}’s colours.
            <Button size="sm" icon={Undo2} onClick={() => setAppearance({ custom: {} })}>
              Use {preset.name}’s own
            </Button>
          </div>
        )}

        <Row label="Text size" help="Every label and figure scales">
          <Segmented
            tone="accent"
            label="Text size"
            value={a.textSize}
            onChange={(v) => set("textSize", v)}
            options={[
              { value: "s", label: "S" },
              { value: "m", label: "M" },
              { value: "l", label: "L" },
              { value: "xl", label: "XL" },
            ]}
          />
        </Row>
        <Row label="Heading font" help="Titles and big figures only">
          <Segmented
            tone="accent"
            label="Heading font"
            value={a.heading}
            onChange={(v) => set("heading", v)}
            options={[
              { value: "sans", label: "Urbanist" },
              { value: "serif", label: "Newsreader" },
            ]}
          />
        </Row>
        <Row label="Glow" help="A soft halo on the main button and active page">
          <Slider label="Glow" value={a.glow} min={LIMITS.glow[0]} max={LIMITS.glow[1]} step={5} onChange={(v) => set("glow", v)} format={(v) => `${v}%`} />
        </Row>
        <Row label="Style" help="Glass shows the photo through the cards">
          <Segmented
            tone="accent"
            label="Style"
            value={a.surface}
            onChange={(v) => set("surface", v)}
            options={[
              { value: "glass", label: "Glass" },
              { value: "solid", label: "Solid" },
            ]}
          />
        </Row>
        <Row label="Roundness" help="Cards, buttons, inputs, menus">
          <Slider label="Roundness" value={a.radius} min={LIMITS.radius[0]} max={LIMITS.radius[1]} onChange={(v) => set("radius", v)} format={(v) => `${v}px`} />
        </Row>
        <Row label="Density" help="Compact fits more on a screen">
          <Segmented
            tone="accent"
            label="Density"
            value={a.density}
            onChange={(v) => set("density", v)}
            options={[
              { value: "comfortable", label: "Comfortable" },
              { value: "compact", label: "Compact" },
            ]}
          />
        </Row>
        <Row label="Focus ring" help="The outline that follows the keyboard">
          <Slider label="Focus ring" value={a.ring} min={LIMITS.ring[0]} max={LIMITS.ring[1]} onChange={(v) => set("ring", v)} format={(v) => `${v}px`} />
        </Row>
        <Row label="Motion" help="Calm switches changes without animating them">
          <Segmented
            tone="accent"
            label="Motion"
            value={a.motion}
            onChange={(v) => set("motion", v)}
            options={[
              { value: "full", label: "Full" },
              { value: "calm", label: "Calm" },
            ]}
          />
        </Row>
        <Row label="Reset" help="Back to the default look">
          <Button icon={RotateCcw} onClick={reset}>
            Reset to defaults
          </Button>
        </Row>

        <p className="mt-4 flex items-center gap-2.5 rr-12 bg-well px-3.5 py-2.5 text-sm font-semibold text-ink-2">
          <Info size={15} className="shrink-0 text-muted" aria-hidden />
          Changes apply right away and are saved in this browser.
        </p>
      </Card>

      <Preview />
    </div>
  );
}

function Row({ label, help, children }: { label: string; help: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[58px] items-center justify-between gap-x-6 gap-y-2.5 border-b border-line py-2.5 max-tab:flex-col max-tab:items-stretch">
      <div className="min-w-0">
        <div className="text-base font-semibold">{label}</div>
        <div className="text-xs text-muted">{help}</div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

/** Photo tile. A real radio button underneath gives arrow keys and screen-reader support. */
function PresetOption({ id, checked, onPick, theme }: { id: PresetId; checked: boolean; onPick: () => void; theme: "dark" | "light" }) {
  const p = presetById(id);
  // Fetch the backdrop on hover, so it is ready when the preset is picked.
  const warmUp = () => {
    new window.Image().src = presetImage(id, theme, window.innerWidth < 761);
  };
  return (
    <label
      onPointerEnter={warmUp}
      className={cn(
        "relative block cursor-pointer overflow-hidden rr-12 bg-well transition-shadow duration-150 has-focus-visible:outline-(length:--ring-w) has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
        checked ? "shadow-[0_0_0_2px_var(--accent)]" : "shadow-[0_0_0_1px_var(--line)] hover:shadow-[0_0_0_1px_var(--line-strong)]",
      )}
    >
      <input type="radio" name="preset" value={id} checked={checked} onChange={onPick} className="sr-only" />
      <Image src={presetImage(id, "thumb")} alt="" width={360} height={240} unoptimized loading="eager" className="aspect-[3/2] w-full object-cover" />
      <span className="flex items-center gap-2 px-2.5 py-2 text-sm font-semibold">
        <span className="flex shrink-0" aria-hidden>
          <span className="size-4 rounded-full shadow-[0_0_0_2px_var(--solid)]" style={{ background: p.primary }} />
          <span className="-ml-1 size-4 rounded-full shadow-[0_0_0_2px_var(--solid)]" style={{ background: p.secondary }} />
        </span>
        <span className="truncate">{p.name}</span>
      </span>
    </label>
  );
}

const BARS = [46, 72, 30, 88, 54, 64];

/** Small sample of the interface, so a change is visible next to the controls. */
function Preview() {
  const [mode, setMode] = useState<"focus" | "break">("focus");
  return (
    <Card index={2} className="lap:sticky lap:top-[calc(var(--frame)+var(--topbar-h)+18px)]">
      <CardHeader title="Preview" icon={Eye} />
      <h3 className="font-heading text-2xl font-semibold">Client proposal</h3>
      <p className="mt-1 text-md text-muted">25 minutes before the stand-up.</p>
      <div className="mt-4 flex h-[72px] items-end gap-1.5" aria-hidden>
        {BARS.map((h, i) => (
          <span key={i} className={cn("flex-1 rr-6", i % 2 ? "bg-accent-2" : "bg-accent")} style={{ height: `${h}%` }} />
        ))}
      </div>
      <div className="mt-3">
        <ProgressBar value={0.62} />
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        <Chip active={mode === "focus"} onClick={() => setMode("focus")}>
          Pomodoro
        </Chip>
        <Chip active={mode === "break"} onClick={() => setMode("break")}>
          Short break
        </Chip>
      </div>
      <input
        placeholder="Type something"
        aria-label="Sample text box"
        className="mt-3 h-10 w-full rr-10 bg-well px-3 outline-none well-ring placeholder:text-faint focus:shadow-[inset_0_0_0_1.5px_var(--accent)]"
      />
      <div className="mt-3 flex gap-2">
        <Button variant="primary" icon={Play}>
          Start
        </Button>
        <Button>Later</Button>
      </div>
    </Card>
  );
}
