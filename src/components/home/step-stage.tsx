"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useDesktop, useHover, useMotionWelcome } from "@/lib/motion/use-motion";

type StepStageProps = {
  /** Its place in the row, so the drawings start one after another on desktop. */
  order: number;
  className: string;
  children: ReactNode;
};

/** The mock's timing (`ink.js`), in ms. */
const DRAW_STAGGER_MS = 220;
const DRAW_MS = 2100;
/** On phones the pen crosses the drawing in one sweep (globals.css). */
const SWEEP_MS = 1300;
const SHAPE_STAGGER_MS = 24;
const SHAPE_STAGGER_MAX_MS = 820;
/** How much of the step is on the screen when the pen starts, so nobody passes an empty place. */
const PEN_STARTS_AT = 0.15;

/** The middle of the screen, where a step plays when there is no mouse. */
const MIDDLE_OF_SCREEN = "-38% 0px -46% 0px";

/**
 * One step of "How a bouquet is made" (specs/030-home-depth-motion FR-040, research R12). The server
 * draws it finished. If it isn't on the screen yet when the script gets to it, a pen draws it once
 * as it comes; then it plays its scene under the pointer, or without a mouse in the middle of the screen.
 * With motion off it stays as it is. CSS in globals.css under "Step drawings".
 */
export function StepStage({ order, className, children }: StepStageProps) {
  const ref = useRef<HTMLLIElement>(null);
  const moves = useMotionWelcome();
  const hovers = useHover();
  const desktop = useDesktop();
  const [pen, setPen] = useState<"done" | "waiting" | "drawing">("done");
  const [playing, setPlaying] = useState(false);
  const wait = desktop ? order * DRAW_STAGGER_MS : 0;
  const drawTime = desktop ? DRAW_MS : SWEEP_MS;

  useEffect(() => {
    const step = ref.current;
    if (!step || !moves) return;
    const timers: number[] = [];
    // Emptied for the pen just before it comes, not all four at once while the page is starting.
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.at(-1)?.isIntersecting) return;
        near.disconnect();
        const { top, bottom } = step.getBoundingClientRect();
        // On the screen already: it stays as it is.
        if (top < window.innerHeight && bottom > 0) return;
        if (desktop) {
          // Every line counts as one long, so one dash draws it whatever its length.
          step.querySelectorAll<SVGElement>(".ink :is(path, ellipse, circle)").forEach((shape, index) => {
            shape.setAttribute("pathLength", "1");
            shape.style.setProperty("--n", `${Math.min(index * SHAPE_STAGGER_MS, SHAPE_STAGGER_MAX_MS)}ms`);
          });
        }
        setPen("waiting");
        watch.observe(step);
      },
      { rootMargin: "60% 0px" },
    );
    const watch = new IntersectionObserver(
      (entries) => {
        if ((entries.at(-1)?.intersectionRatio ?? 0) < PEN_STARTS_AT) return;
        watch.disconnect();
        timers.push(
          window.setTimeout(() => setPen("drawing"), wait),
          window.setTimeout(() => setPen("done"), wait + drawTime),
        );
      },
      { threshold: PEN_STARTS_AT },
    );
    near.observe(step);
    return () => {
      near.disconnect();
      watch.disconnect();
      for (const timer of timers) window.clearTimeout(timer);
      setPen("done");
    };
  }, [moves, desktop, wait, drawTime]);

  useEffect(() => {
    const step = ref.current;
    if (!step || !moves || hovers) return;
    const middle = new IntersectionObserver((entries) => setPlaying(entries.at(-1)?.isIntersecting ?? false), {
      rootMargin: MIDDLE_OF_SCREEN,
    });
    middle.observe(step);
    return () => middle.disconnect();
  }, [moves, hovers]);

  return (
    <li
      ref={ref}
      data-pen={pen === "done" ? undefined : pen}
      data-playing={(moves && playing && pen === "done") || undefined}
      onPointerEnter={hovers ? () => setPlaying(true) : undefined}
      onPointerLeave={hovers ? () => setPlaying(false) : undefined}
      className={className}
    >
      {children}
    </li>
  );
}
