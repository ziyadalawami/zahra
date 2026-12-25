"use client";

import { useLocale } from "next-intl";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { DrawnGarden } from "@/components/garden/drawn-garden";
import { getDirection } from "@/i18n/locale-config";
import type { GardenHeight } from "@/lib/garden/garden-plan";
import { isBeforePhoto, MOMENTS_GARDEN_HEIGHT, MOMENTS_WIDTH } from "@/lib/home/moments-flow";
import { whenIdle } from "@/lib/motion/when-idle";
import { useDesktop, useMotionWelcome } from "@/lib/motion/use-motion";

type MomentsRowProps = {
  /** Names the row for screen readers and says how to move it. */
  label: string;
  /** The photos, drawn by the server. */
  children: ReactNode;
};

/**
 * The garden of "Made for your moments" (specs/030-home-depth-motion FR-020 to FR-022, research R6,
 * mock look A). It is a row that scrolls sideways by hand: swiped, or moved with the arrow keys. On
 * desktop with motion on it follows the page instead, which never stops for it: the photos pass while
 * the page scrolls on, with flowers behind and in front moving at their own pace. All of that
 * movement is CSS (globals.css, "Moments"); nothing here waits for it or drives it.
 */
export function MomentsRow({ label, children }: MomentsRowProps) {
  const row = useRef<HTMLDivElement>(null);
  const isRtl = getDirection(useLocale()) === "rtl";
  const desktop = useDesktop();
  const moves = useMotionWelcome();
  // The same question the CSS asks. False on the server, where the first two are.
  const flows = desktop && moves && CSS.supports("animation-timeline: view()");

  useEffect(() => {
    const element = row.current;
    if (!flows || !element) return;
    // Swiped by hand before the window grew to desktop size.
    element.scrollLeft = 0;
    // The photos pass within one screen of scrolling, which is too short to fetch them on the way.
    return whenIdle(() => {
      for (const photo of element.querySelectorAll("img")) photo.loading = "eager";
    });
  }, [flows]);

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
      tabIndex={flows ? undefined : 0}
      className="moments-row scrollbar-none"
      style={
        {
          "--row-phone": MOMENTS_WIDTH.phone,
          "--row-desktop": MOMENTS_WIDTH.desktop,
          "--garden-height": MOMENTS_GARDEN_HEIGHT,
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
          />
        </div>
      </div>
    </div>
  );
}
