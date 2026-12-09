/** Four moving bars: this sound is playing. */
export function Equalizer({ size = 18 }: { size?: number }) {
  return (
    <span className="flex items-end gap-[2px]" style={{ height: size }} aria-hidden>
      {[0.9, 0.6, 0.75, 1.05].map((seconds, i) => (
        <span key={i} className="h-full w-[3px] origin-bottom rounded-full bg-current" style={{ animation: `eq ${seconds}s ${-i * 0.35}s ease-in-out infinite alternate` }} />
      ))}
    </span>
  );
}
