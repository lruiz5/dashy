"use client";

import { Volume2 } from "lucide-react";
import Image from "next/image";
import { SOUNDS, useSound } from "@/components/shell/sound";
import { Card, CardHeader } from "@/components/ui/Card";
import { Slider } from "@/components/ui/Controls";
import { Equalizer } from "@/components/ui/Equalizer";
import { useData, useStore } from "@/lib/data-store";
import { cn } from "@/lib/utils";

export function SoundsView() {
  const { playing, toggle } = useSound();
  const { soundVolume } = useData();
  const store = useStore();
  return (
    <>
      <ul className="mb-[var(--gap)] grid grid-cols-2 gap-[var(--gap)] lap:grid-cols-4">
        {SOUNDS.map((s, i) => {
          const on = playing === s.id;
          return (
            <li key={s.id} className="rise-in" style={{ "--i": 1 + i } as React.CSSProperties}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(s.id)}
                className={cn(
                  "group relative flex aspect-[4/5] w-full flex-col justify-end overflow-hidden rounded-card p-4 text-left text-white shadow-card tab:aspect-[5/4]",
                  on && "outline-2 outline-offset-2 outline-accent",
                )}
              >
                <Image
                  src={`/images/sounds/${s.id}.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 1000px) 25vw, 50vw"
                  loading="eager"
                  className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.04]"
                />
                <span className="absolute inset-0 rounded-[inherit] bg-gradient-to-t from-black/80 via-black/25 to-transparent shadow-[inset_0_0_0_1px_rgb(255_255_255/0.22)]" aria-hidden />
                {on && (
                  <span className="absolute top-3.5 right-3.5 grid size-9 place-items-center rr-10 bg-black/45 text-white">
                    <Equalizer />
                  </span>
                )}
                <span className="relative text-xl font-semibold">{s.name}</span>
                <span className="relative text-sm font-semibold text-white/85">{on ? "Playing. Tap to stop." : "Tap to play"}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <Card index={5}>
        <CardHeader title="Volume" icon={Volume2} />
        <Slider label="Volume" value={soundVolume} min={0} max={100} step={5} wide onChange={(v) => store.update((d) => ({ ...d, soundVolume: v }))} format={(v) => `${v}%`} />
        <p className="mt-3 text-md text-ink-2">Your browser makes these sounds as they play, so nothing is downloaded. They carry on while you use the rest of the app; stop them here or from the top bar.</p>
      </Card>
    </>
  );
}
