"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";

/**
 * For movement that CSS can't tie to the scroll (specs/030-home-depth-motion research R3). Calls
 * `follow` once per frame while the page scrolls and the element is near the screen. The
 * page's scroll is only read, never set. Nothing runs while `active` is false, which is where
 * a piece passes `useMotionWelcome()`. `rest` puts the element back when it stops.
 */
export function useScrollFrame(
  ref: RefObject<Element | null>,
  active: boolean,
  follow: () => void,
  rest: () => void,
) {
  const onFrame = useEffectEvent(follow);
  const onRest = useEffectEvent(rest);

  useEffect(() => {
    const element = ref.current;
    if (!element || !active) return;
    let follows = false;
    let frame = 0;
    const schedule = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        onFrame();
      });
    };
    const start = () => {
      follows = true;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      schedule();
    };
    const stop = () => {
      follows = false;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const near = new IntersectionObserver(
      (entries) => {
        const isNear = entries.at(-1)?.isIntersecting ?? false;
        if (isNear === follows) return;
        if (isNear) {
          start();
        } else {
          stop();
          // A fast jump can leave the screen between two frames: finish at the end it left by.
          onFrame();
        }
      },
      { rootMargin: "25% 0px" },
    );
    near.observe(element);
    return () => {
      near.disconnect();
      stop();
      onRest();
    };
  }, [ref, active]);
}
