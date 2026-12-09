"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useData } from "@/lib/data-store";
import { setSoundVolume, startSound, unlockAudio, type SoundId } from "@/lib/sound-engine";
import { useToast } from "./toast";

/** The four soundscapes. Pictures are made from the photos in photos/ by scripts/build-preset-images.mjs. */
export const SOUNDS: { id: SoundId; name: string; alt: string }[] = [
  { id: "rain", name: "Palm rain", alt: "Dark green palm fronds" },
  { id: "waves", name: "Evening tide", alt: "A stone breakwater running into a calm pink sea" },
  { id: "wind", name: "Meadow wind", alt: "Tall grass with dew in low sunlight" },
  { id: "pond", name: "Koi pond", alt: "Orange and white koi in dark water" },
];

interface SoundApi {
  playing: SoundId | null;
  /** Plays a sound, or stops it when it is already playing. */
  toggle: (id: SoundId) => void;
  stop: () => void;
}

const SoundCtx = createContext<SoundApi | null>(null);
export function useSound() {
  const ctx = useContext(SoundCtx);
  if (!ctx) throw new Error("useSound must be used inside <AppProviders>");
  return ctx;
}

/** Lives above the pages, so a sound keeps playing while you move around the app. */
export function SoundProvider({ children }: { children: ReactNode }) {
  const [playing, setPlaying] = useState<SoundId | null>(null);
  const { soundVolume } = useData();
  const toast = useToast();

  useEffect(() => setSoundVolume(soundVolume), [soundVolume]);
  useEffect(() => (playing ? startSound(playing) : undefined), [playing]);

  const stop = useCallback(() => setPlaying(null), []);
  const toggle = useCallback(
    (id: SoundId) => {
      unlockAudio();
      setPlaying((p) => (p === id ? null : id));
      if (playing !== id) toast(`${SOUNDS.find((s) => s.id === id)?.name} is playing`);
    },
    [playing, toast],
  );

  const value = useMemo(() => ({ playing, toggle, stop }), [playing, toggle, stop]);
  return <SoundCtx.Provider value={value}>{children}</SoundCtx.Provider>;
}
