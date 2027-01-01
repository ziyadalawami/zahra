"use client";

import { useRef, type CSSProperties } from "react";
import { clamp } from "@/lib/motion/easing";
import { useMotionWelcome } from "@/lib/motion/use-motion";
import { useScrollFrame } from "@/lib/motion/use-scroll-frame";
import { cn } from "@/lib/utils";

/** The thread is uncovered as its place passes this far down the screen. */
const UNCOVER_AT = 0.72;

type ThreadProps = {
  id: string;
  viewBox: string;
  path: string;
  /** How far the thread reaches into the card's section, in px. */
  below: number;
  className: string;
};

/** A dotted thread as large as its box, uncovered from its start as the page scrolls. */
function Thread({ id, viewBox, path, below, className }: ThreadProps) {
  const ref = useRef<HTMLDivElement>(null);
  const moves = useMotionWelcome();

  useScrollFrame(
    ref,
    moves,
    () => {
      const box = ref.current?.getBoundingClientRect();
      if (!box || box.height === 0) return;
      const shown = clamp((window.innerHeight * UNCOVER_AT - box.top) / box.height);
      ref.current?.style.setProperty("--covered", (1 - shown).toFixed(4));
    },
    () => ref.current?.style.removeProperty("--covered"),
  );

  // Rose on the steps' paper, gold on the card's dark ground.
  const parts: { colour: string; style: CSSProperties }[] = [
    { colour: "primary", style: { clipPath: `inset(-20px -50px ${below}px)` } },
    { colour: "gold", style: { clipPath: `inset(calc(100% - ${below}px) -50px -20px)` } },
  ];
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="thread-to-card"
      className={cn("pointer-events-none absolute rtl:-scale-x-100", className)}
    >
      {parts.map(({ colour, style }) => (
        <svg
          key={colour}
          focusable="false"
          viewBox={viewBox}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
          style={style}
        >
          <mask id={`thread-${id}-${colour}`} maskUnits="userSpaceOnUse" x="-10%" y="-10%" width="120%" height="120%">
            <path
              d={path}
              pathLength={1}
              fill="none"
              stroke="white"
              strokeWidth={14}
              strokeDasharray="1 1"
              style={{ strokeDashoffset: "var(--covered, 0)" }}
            />
          </mask>
          <g mask={`url(#thread-${id}-${colour})`}>
            <path
              d={path}
              vectorEffect="non-scaling-stroke"
              className="dotted-thread"
              style={{ stroke: `var(--${colour})` }}
            />
          </g>
        </svg>
      ))}
    </div>
  );
}

/**
 * The thread of the four steps runs on to the gift envelope (specs/030-home-depth-motion FR-041,
 * research R13). Decoration: complete with motion off and without JavaScript. On phones it starts
 * under the studio link and hangs on the line between the two sections.
 */
export function PhoneThreadToCard() {
  return (
    <div className="relative z-2 h-0 overflow-x-clip lg:hidden">
      <Thread
        id="phone"
        viewBox="0 0 390 190"
        path="M195 0C351 60 46.8 76 117 126S195 160 195 190"
        below={54}
        className="inset-x-0 -top-[136px] h-[190px]"
      />
    </div>
  );
}

/**
 * On desktop it starts where the steps' own thread ends, heading down, and its box stretches from
 * there to the card whatever the texts' height. It stands in the steps' box (`StudioSteps`): the
 * same sides and `--thread-height`, and the section's foot (150px) plus 62px under it.
 */
export function DesktopThreadToCard() {
  return (
    <Thread
      id="desktop"
      viewBox="-64 0 1440 434"
      path="M1345 0C1345 130 1300 225 1126 243S742 210 846 330S656 380 656 434"
      below={62}
      className="-inset-x-16 top-[calc(var(--thread-height)*150/230)] -bottom-[212px] hidden lg:block"
    />
  );
}
