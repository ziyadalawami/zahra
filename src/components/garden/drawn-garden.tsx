"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import type { GardenOptions } from "@/lib/garden/drawn-garden";
import { useMotionWelcome } from "@/lib/motion/use-motion";
import { cn } from "@/lib/utils";

type DrawnGardenProps = GardenOptions & {
  /** `back` and `wall` are bare outlines; `front` is coloured in. */
  layer: "back" | "front" | "wall";
  /** Gives the garden its height, so nothing moves when it is drawn. */
  className?: string;
};

/**
 * A row of drawn flowers along the foot of its parent (specs/030-home-depth-motion research R7).
 * The drawing code and the flowers load only when the place comes near the screen, so no page's
 * first load carries them. They lean from the pointer, or from a tap, anywhere in the nearest
 * `data-garden-area`. Decoration: hidden from screen readers, and links under it still work.
 */
export function DrawnGarden({ layer, className, ...options }: DrawnGardenProps) {
  const ref = useRef<HTMLDivElement>(null);
  const moves = useMotionWelcome();
  const getOptions = useEffectEvent(() => options);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    let left = false;
    let remove: (() => void) | undefined;
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.at(-1)?.isIntersecting) return;
        near.disconnect();
        void import("@/lib/garden/drawn-garden").then(
          ({ growGarden }) => {
            if (left) return;
            const area = host.closest<HTMLElement>("[data-garden-area]") ?? host.parentElement ?? host;
            remove = growGarden(host, area, getOptions(), !moves);
          },
          // Decoration: a lost connection leaves the page without its flowers, and nothing else.
          () => undefined,
        );
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(host);
    return () => {
      left = true;
      near.disconnect();
      remove?.();
    };
  }, [moves]);

  return <div ref={ref} aria-hidden="true" data-slot="drawn-garden" data-layer={layer} className={cn("drawn-garden", className)} />;
}
