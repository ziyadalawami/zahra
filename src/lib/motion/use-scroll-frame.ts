"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";
import { followScroll } from "./scroll-frames";

/**
 * Calls `follow` once per frame while the page scrolls and the element is near the screen
 * (specs/030-home-depth-motion research R3). Nothing runs while `active` is false, which is where
 * a piece passes `useMotionWelcome()`. `rest` puts the element back when it stops.
 */
export function useScrollFrame(
  ref: RefObject<Element | null>,
  active: boolean,
  follow: () => void,
  rest?: () => void,
) {
  const onFrame = useEffectEvent(follow);
  const onRest = useEffectEvent(() => rest?.());

  useEffect(() => {
    const element = ref.current;
    if (!element || !active) return;
    let stop: (() => void) | undefined;
    const near = new IntersectionObserver(
      (entries) => {
        const isNear = entries.at(-1)?.isIntersecting ?? false;
        if (isNear) {
          stop ??= followScroll(() => onFrame());
        } else if (stop) {
          stop();
          stop = undefined;
          // A fast jump can leave the screen between two frames: finish at the end it left by.
          onFrame();
        }
      },
      { rootMargin: "25% 0px" },
    );
    near.observe(element);
    return () => {
      near.disconnect();
      stop?.();
      onRest();
    };
  }, [ref, active]);
}
