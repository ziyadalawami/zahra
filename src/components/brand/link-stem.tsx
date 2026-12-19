import { STEM_BOX_HEIGHT, STEM_BOX_WIDTH, STEM_VIEW_BOX, stemDrawing } from "@/lib/brand/link-stem-geometry";

const STEM = stemDrawing();

/**
 * The stem under a header, footer or single link (specs/024-brand-foundation research R8, the
 * "Decided details" board): a wavy line with one leaf and a blossom at its tip. It is pinned at
 * the link's end and clipped to the link's width; the `.link-z3` rules in globals.css grow it from
 * the start side on hover and keep it shown on the current page. Decorative.
 */
export function LinkStem() {
  return (
    <span className="link-stem" aria-hidden="true">
      <svg viewBox={STEM_VIEW_BOX} width={STEM_BOX_WIDTH} height={STEM_BOX_HEIGHT} focusable="false">
        <g fill="currentColor">
          <path d={STEM.path} fill="none" stroke="currentColor" strokeWidth={1} strokeLinecap="round" />
          <g transform={STEM.leafTransform}>
            <path className="link-stem-leaf" d={STEM.leafPath} />
          </g>
          <g className="link-stem-tip">
            {STEM.petals.map((petal) => (
              <circle key={`${petal.cx},${petal.cy}`} cx={petal.cx} cy={petal.cy} r={petal.r} />
            ))}
            <circle className="link-stem-eye" cx={STEM.eye.cx} cy={STEM.eye.cy} r={STEM.eye.r} />
          </g>
        </g>
      </svg>
    </span>
  );
}
