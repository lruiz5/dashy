import { cn } from "@/lib/utils";

/** Dashy mark: a "D" with a dash, on an accent tile. */
export function BrandMark({ size = 38, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn("grid shrink-0 place-items-center rr-11 bg-accent text-on-accent", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 4.5h5a7.5 7.5 0 0 1 0 15H6z" />
        <path d="M9.5 12h5.5" />
      </svg>
    </span>
  );
}

interface AvatarProps {
  initials: string;
  src?: string;
  size?: number;
  online?: boolean;
  className?: string;
}

export function Avatar({ initials, src, size = 36, online, className }: AvatarProps) {
  return (
    <span className={cn("relative inline-grid shrink-0", className)} style={{ width: size, height: size }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- tiny avatar, user-supplied path
        <img src={src} alt="" className="size-full rounded-full object-cover" />
      ) : (
        <span
          className="grid size-full place-items-center rounded-full bg-[color-mix(in_oklab,var(--accent)_30%,white)] font-bold text-[oklch(0.23_0.02_var(--hue))] shadow-[inset_0_0_0_2px_rgb(255_255_255/0.6)]"
          style={{ fontSize: size * 0.36 }}
          aria-hidden
        >
          {initials}
        </span>
      )}
      {online && (
        <span className="absolute right-0 bottom-0 size-[9px] rounded-full bg-accent shadow-[0_0_0_2px_var(--solid)]" aria-hidden />
      )}
    </span>
  );
}
