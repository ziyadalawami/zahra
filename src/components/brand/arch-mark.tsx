import { useId } from "react";
import {
  ARCH_BOX_HEIGHT,
  ARCH_BOX_WIDTH,
  ARCH_PATH,
  ARCH_VIEW_BOX,
  markShapes,
  SPRIG_TRANSFORM,
  STEM_PATHS,
  STEM_STROKE_WIDTH,
} from "@/lib/brand/arch-mark-geometry";
import { cn } from "@/lib/utils";

type ArchMarkProps = {
  /** How open the blossoms are: 0 buds, 1 open (the default). */
  open?: number;
  /** Height in px; the width follows the arch's 68:90 shape. */
  height: number;
  className?: string;
};

/**
 * The brand mark (specs/024-brand-foundation research R6, the logo board): an arched window in
 * `currentColor` with a flowering sprig cut out of it, so the ground shows through the sprig. The
 * header's logo opens it on hover (`AnimatedArchMark`); everywhere else it is drawn open.
 * Decorative: the store name is always given as text beside it.
 */
export function ArchMark({ open = 1, height, className }: ArchMarkProps) {
  const maskId = `arch${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={ARCH_VIEW_BOX}
      width={Math.round((height * ARCH_BOX_WIDTH) / ARCH_BOX_HEIGHT)}
      height={height}
      fill="currentColor"
      className={cn("block shrink-0", className)}
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={100} height={100}>
          <rect width={100} height={100} fill="white" />
          <g transform={SPRIG_TRANSFORM}>
            <g fill="none" stroke="black" strokeWidth={STEM_STROKE_WIDTH} strokeLinecap="round">
              {STEM_PATHS.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
            {markShapes(open).map((circle, index) => (
              <circle
                // The circles keep their order for a given `open`, so the index is stable.
                key={index}
                cx={circle.cx}
                cy={circle.cy}
                r={circle.r}
                fill={circle.kind === "cut" ? "black" : "white"}
              />
            ))}
          </g>
        </mask>
      </defs>
      <path mask={`url(#${maskId})`} d={ARCH_PATH} />
    </svg>
  );
}
