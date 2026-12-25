"use client";

import { useRef } from "react";
import { between } from "@/lib/motion/easing";
import { useMotionWelcome } from "@/lib/motion/use-motion";
import { useScrollFrame } from "@/lib/motion/use-scroll-frame";
import { cn } from "@/lib/utils";

type ThreadProps = {
  id: string;
  /** The drawing is `width` by `above + below`; the card's section starts `above` px from its top. */
  width: number;
  above: number;
  below: number;
  path: string;
  className: string;
};

/** From under the studio link on phones; in from the side of the page on desktop (mock `.thread-down`). */
const PHONE: ThreadProps = {
  id: "phone",
  width: 390,
  above: 136,
  below: 54,
  path: "M195 0C351 60 46.8 76 117 126S195 160 195 190",
  className: "lg:hidden",
};
const DESKTOP: ThreadProps = {
  id: "desktop",
  width: 1440,
  above: 430,
  below: 74,
  path: "M1470 0C1430 120 1410 240 1190 310S806 280 910 400S720 450 720 504",
  className: "hidden lg:block",
};

/** The thread is uncovered as its place passes this far down the screen. */
const UNCOVER_AT = 0.72;

function Thread({ id, width, above, below, path, className }: ThreadProps) {
  const ref = useRef<SVGSVGElement>(null);
  const cover = useRef<SVGPathElement>(null);
  const moves = useMotionWelcome();

  useScrollFrame(
    ref,
    moves,
    () => {
      const box = ref.current?.getBoundingClientRect();
      if (!box || box.height === 0) return;
      const shown = between(window.innerHeight * UNCOVER_AT - box.top, 0, box.height);
      if (cover.current) cover.current.style.strokeDashoffset = (1 - shown).toFixed(4);
    },
    () => {
      if (cover.current) cover.current.style.strokeDashoffset = "";
    },
  );

  const height = above + below;
  const change = above / height;
  return (
    <svg
      ref={ref}
      focusable="false"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={cn("absolute inset-x-0 w-full overflow-visible rtl:-scale-x-100", className)}
      style={{ height, top: -above }}
    >
      <defs>
        {/* Rose on the steps' paper, gold on the card's dark ground. */}
        <linearGradient id={`thread-colour-${id}`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={0} y2={height}>
          <stop offset={change} className="[stop-color:var(--primary)]" />
          <stop offset={change} className="[stop-color:var(--gold)]" />
        </linearGradient>
        <mask id={`thread-cover-${id}`} maskUnits="userSpaceOnUse" x={-50} y={-20} width={width + 100} height={height + 40}>
          <path ref={cover} d={path} pathLength={1} fill="none" stroke="white" strokeWidth={14} strokeDasharray="1 1" />
        </mask>
      </defs>
      <g mask={`url(#thread-cover-${id})`}>
        <path
          d={path}
          vectorEffect="non-scaling-stroke"
          className="dotted-thread"
          style={{ stroke: `url(#thread-colour-${id})` }}
        />
      </g>
    </svg>
  );
}

/**
 * The thread of the four steps runs on to the gift envelope (specs/030-home-depth-motion FR-041,
 * research R13), uncovered as the page scrolls. It hangs on the line between the two sections, so it
 * needs no measuring and follows them when their height changes. Decoration: complete with motion
 * off and without JavaScript.
 */
export function ThreadToCard() {
  return (
    <div aria-hidden="true" data-slot="thread-to-card" className="pointer-events-none relative z-2 h-0 overflow-x-clip">
      <Thread {...PHONE} />
      <Thread {...DESKTOP} />
    </div>
  );
}
