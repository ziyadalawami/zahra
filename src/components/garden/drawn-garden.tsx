"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import type { GardenOptions } from "@/lib/garden/drawn-garden";
import { useMotionWelcome } from "@/lib/motion/use-motion";
import { whenNear } from "@/lib/motion/when-near";
import { cn } from "@/lib/utils";

type DrawnGardenProps = GardenOptions & {
  /** Gives the garden its height, so nothing moves when it is drawn. */
  className?: string;
};

/**
 * A row of drawn flowers along the foot of its parent (specs/030-home-depth-motion research R7).
 * The drawing code and the flowers load only when the place comes near the screen, so no page's
 * first load carries them. They lean from the pointer, or from a tap, anywhere in the nearest
 * `data-garden-area`. Decoration: hidden from screen readers, and links under it still work.
 */
export function DrawnGarden({ className, ...options }: DrawnGardenProps) {
  const ref = useRef<HTMLDivElement>(null);
  const moves = useMotionWelcome();
  const getOptions = useEffectEvent(() => options);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    let left = false;
    let remove: (() => void) | undefined;
    const forget = whenNear(host, "100% 0px", () => {
      void import("@/lib/garden/drawn-garden").then(
        ({ growGarden }) => {
          if (left) return;
          const area = host.closest<HTMLElement>("[data-garden-area]") ?? host.parentElement ?? host;
          remove = growGarden(host, area, getOptions(), !moves);
        },
        // Decoration: a lost connection leaves the page without its flowers, and nothing else.
        () => undefined,
      );
    });
    return () => {
      left = true;
      forget();
      remove?.();
    };
  }, [moves]);

  return <div ref={ref} aria-hidden="true" data-slot="drawn-garden" data-layer={options.layer} className={cn("drawn-garden", className)} />;
}
