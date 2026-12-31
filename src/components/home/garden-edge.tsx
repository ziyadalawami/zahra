"use client";

import { useLocale } from "next-intl";
import { DrawnGarden } from "@/components/garden/drawn-garden";
import { getDirection } from "@/i18n/locale-config";
import type { GardenHeight } from "@/lib/garden/garden-plan";

/** From `from` (0 to 1, on the side away from the hero's words) to the screen's edge: low, then taller. */
const rising =
  (from: number, low: number, more: number, isRtl: boolean): GardenHeight =>
  (share) => {
    const along = ((isRtl ? 1 - share : share) - from) / (1 - from);
    // No height is no flower: the words' side stays clear.
    return along < 0 ? 0 : low + more * Math.sin(along * Math.PI * 0.62);
  };

/**
 * Pale line-drawn flowers along the top of the wall that slides over the home page's hero (hero edge
 * round 2026-12-31, mock C). They stand on the side away from the hero's words and lean from the
 * pointer. Colours and height are in globals.css under "Walls".
 */
export function GardenEdge() {
  const isRtl = getDirection(useLocale()) === "rtl";
  return (
    <div className="garden-edge relative">
      <DrawnGarden
        layer="back"
        className="h-full"
        seed={37}
        kinds={["cosmos", "spike", "daisy", "sprig", "grass", "tulip", "blossom", "bud"]}
        phone={{ density: 5, size: 0.62, tall: rising(0.6, 40, 70, isRtl) }}
        desktop={{ density: 3, size: 0.95, tall: rising(0.52, 44, 116, isRtl) }}
        open={0.85}
        push={0.36}
        reach={150}
        startAt={0.3}
      />
    </div>
  );
}
