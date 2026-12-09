import type { AreaId } from "@/lib/types";
import { areaColor } from "@/lib/utils";

/** Opaque area tint over the solid well, so blocks read clearly over the glass and the photo. */
export function blockStyle(area: AreaId, done?: boolean) {
  const c = areaColor(area);
  return {
    background: `color-mix(in srgb, ${c} ${done ? 12 : 24}%, var(--well-solid))`,
    boxShadow: `inset 2px 0 0 ${c}, inset 0 0 0 1px color-mix(in srgb, ${c} ${done ? 16 : 30}%, transparent)`,
  };
}
