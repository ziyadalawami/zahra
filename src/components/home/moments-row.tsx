"use client";

import { useLocale } from "next-intl";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { DrawnGarden } from "@/components/garden/drawn-garden";
import { getDirection } from "@/i18n/locale-config";
import type { GardenHeight } from "@/lib/garden/garden-plan";
import { FAR_DRIFT, isBeforePhoto, MOMENTS_GARDEN_HEIGHT, MOMENTS_WIDTH } from "@/lib/home/moments-flow";
import { useEndlessRow } from "@/lib/home/use-endless-row";
import { useSwipedRow } from "@/lib/home/use-swiped-row";
import { whenIdle } from "@/lib/motion/when-idle";
import { whenNear } from "@/lib/motion/when-near";
import { useDesktop, useMotionWelcome, useTouch } from "@/lib/motion/use-motion";

type MomentsRowProps = {
  /** Names the row for screen readers and says how to move it. */
  label: string;
  /** The photos, drawn by the server. */
  children: ReactNode;
};

/**
 * The garden of "Made for your moments" (specs/030-home-depth-motion FR-020 to FR-022, research R6,
 * mock look A). A row without an end that is moved by hand: dragged, swiped, or with the arrow keys.
 * On desktop the photos also pass while the page scrolls on, with flowers behind and in front moving
 * at their own pace (`useEndlessRow`). A touch phone swipes it itself (`useSwipedRow`). The page never stops for it. With motion off, or without
 * JavaScript, it is a plain row that scrolls sideways.
 */
export function MomentsRow({ label, children }: MomentsRowProps) {
  const row = useRef<HTMLDivElement>(null);
  const isRtl = getDirection(useLocale()) === "rtl";
  const desktop = useDesktop();
  const moves = useMotionWelcome();
  // On a touch phone the browser scrolls the row: no script is as smooth.
  const touch = useTouch();
  const swipes = touch && !desktop;
  useEndlessRow(row, { active: moves && !swipes, followsPage: desktop, isRtl });
  useSwipedRow(row, { active: moves && swipes, isRtl });

  useEffect(() => {
    const element = row.current;
    if (!moves || !element) return;
    // The photos come in sideways, too fast to be fetched on the way.
    const fetchAll = () => {
      for (const photo of element.querySelectorAll("img")) photo.loading = "eager";
    };
    // On desktop the page's scroll moves them, and one screen of it is too short to wait for.
    return desktop ? whenIdle(fetchAll) : whenNear(element, "15% 0px", fetchAll);
  }, [desktop, moves]);

  /** Low in front of a photo, `clear` between two; in the mock's units. */
  const tall =
    (layout: "phone" | "desktop", low: number, clear: number): GardenHeight =>
    (share, width, height) => {
      const unit = height / MOMENTS_GARDEN_HEIGHT;
      return (isBeforePhoto((isRtl ? 1 - share : share) * width, width, unit, layout) ? low : clear) * unit;
    };

  return (
    <div
      ref={row}
      data-slot="moments-row"
      data-garden-area=""
      role="group"
      aria-label={label}
      tabIndex={0}
      className="moments-row scrollbar-none"
      style={
        {
          "--row-phone": MOMENTS_WIDTH.phone,
          "--row-desktop": MOMENTS_WIDTH.desktop,
          "--garden-height": MOMENTS_GARDEN_HEIGHT,
          "--far-drift": FAR_DRIFT,
        } as CSSProperties
      }
    >
      <div className="moments-track">
        <div className="moments-far absolute inset-0">
          <DrawnGarden
            layer="back"
            className="moments-garden"
            seed={23}
            clumps
            kinds={["cosmos", "spike", "daisy", "sprig", "grass", "tulip"]}
            phone={{ density: 2.6, size: 0.95, tall: tall("phone", 300, 430) }}
            desktop={{ density: 1.5, size: 1.3, tall: tall("desktop", 300, 430) }}
            open={0.8}
            push={0.2}
            reach={230}
            startAt={0.1}
            loops
          />
        </div>
        {children}
        <div className="moments-near pointer-events-none absolute inset-0 z-2">
          <DrawnGarden
            layer="front"
            className="moments-garden"
            seed={61}
            clumps
            kinds={["blossom", "tulip", "rose", "cosmos", "spike", "daisy", "billy", "grass", "bud"]}
            phone={{ density: 4, size: 0.9, tall: tall("phone", 84, 215) }}
            desktop={{ density: 2.6, size: 1.3, tall: tall("desktop", 92, 270) }}
            open={0.45}
            push={0.46}
            reach={160}
            startAt={0.1}
            loops
          />
        </div>
      </div>
    </div>
  );
}
