"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { slideFromScroll } from "@/lib/home/strip-position";

type PickPhotosProps = {
  /** The photo links, in order. */
  children: ReactNode;
  /** How many photos there are; one photo gets no dots. */
  count: number;
};

/**
 * A pick's photos (specs/025-home-and-story research R7, board `Final`): below `lg` a row that snaps
 * from one photo to the next, with a dot per photo that follows the swipe; on desktop the second
 * photo lies over the first and opens on hover (globals.css, "Product card hover").
 */
export function PickPhotos({ children, count }: PickPhotosProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  const followScroll = useCallback(() => {
    const row = ref.current;
    if (row) setCurrent(slideFromScroll(row.scrollLeft, row.scrollWidth - row.clientWidth, count));
  }, [count]);

  // The photos may have been swiped before this script arrived. Off screen they can't have been, and
  // measuring there would lay out a section the page skips (globals.css, `skip-offscreen`).
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (ref.current?.checkVisibility({ contentVisibilityAuto: true })) followScroll();
    });
    return () => cancelAnimationFrame(frame);
  }, [followScroll]);

  return (
    <>
      <div
        ref={ref}
        onScroll={followScroll}
        data-slot="pick-photos"
        className="relative flex h-[230px] snap-x snap-mandatory overflow-x-auto rounded-lg bg-photo-ground scrollbar-none lg:block lg:h-[520px] lg:overflow-hidden"
      >
        {children}
      </div>
      {count > 1 ? (
        <span aria-hidden="true" data-slot="pick-dots" className="absolute end-[10px] bottom-[9px] flex gap-1 lg:hidden">
          {Array.from({ length: count }, (_, index) => (
            <span
              key={index}
              data-current={index === current ? "" : undefined}
              className="size-[5px] rounded-full bg-ink/35 data-current:bg-ink"
            />
          ))}
        </span>
      ) : null}
    </>
  );
}
