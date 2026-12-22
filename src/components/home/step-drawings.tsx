import type { ReactNode } from "react";

/**
 * The four fine-line drawings of "How a bouquet is made" (specs/025-home-and-story research R9,
 * board `Final`): one pomegranate line, filled from the design tokens. They only decorate the steps
 * they sit beside, so they are hidden from assistive tech. The parent sets their width.
 */
function Drawing({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="34 40 206 146"
      aria-hidden="true"
      focusable="false"
      fill="none"
      strokeWidth={1.15}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="block h-auto w-full overflow-visible stroke-pomegranate **:[vector-effect:non-scaling-stroke]"
    >
      {children}
    </svg>
  );
}

/** A leaf from its foot at `x`, `y`, with its vein. */
function Leaf({ x, y, length, turn }: { x: number; y: number; length: number; turn: number }) {
  const middle = x + length / 2;
  const tip = x + length;
  const swell = length * 0.32;
  return (
    <g transform={`rotate(${turn} ${x} ${y})`}>
      <path
        d={`M ${x} ${y} Q ${middle} ${y - swell} ${tip} ${y} Q ${middle} ${y + swell} ${x} ${y} Z`}
        className="fill-drawing-leaf"
      />
      <path d={`M ${x} ${y} H ${x + length * 0.8}`} />
    </g>
  );
}

const PETAL_TURNS = [0, 72, 144, 216, 288];

/** A small five-petal flower; `size` is from its centre to the middle of a petal. */
function Blossom({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g>
      {PETAL_TURNS.map((turn) => (
        <ellipse
          key={turn}
          cx={x}
          cy={y - size}
          rx={size * 0.52}
          ry={size * 0.92}
          transform={`rotate(${turn} ${x} ${y})`}
          className="fill-card"
        />
      ))}
      <circle cx={x} cy={y} r={size * 0.28} className="fill-pomegranate stroke-none" />
    </g>
  );
}

/** A crate of fresh stems. */
export function PickDrawing() {
  return (
    <Drawing>
      <path d="M 40 176 L 220 176" opacity={0.5} />
      <path d="M 104 124 Q 99 112 100 100" />
      <path d="M 124 124 Q 126 101 124 78" />
      <path d="M 150 124 Q 153 110 150 96" />
      <path d="M 168 124 Q 171 104 168 84" />
      <Leaf x={92} y={116} length={22} turn={205} />
      <Leaf x={166} y={116} length={22} turn={-25} />
      <Leaf x={136} y={104} length={18} turn={-50} />
      <path d="M 117 65.7 C 115.9 79.7 132.1 79.7 131 65.7 L 126.8 70.3 L 124 63.6 L 121.2 70.3 Z" className="fill-drawing-petal" />
      <path d="M 162.5 75.1 C 161.6 86.1 174.4 86.1 173.5 75.1 L 170.2 78.7 L 168 73.4 L 165.8 78.7 Z" className="fill-drawing-petal" />
      <Blossom x={80} y={106} size={5.5} />
      <Blossom x={186} y={108} size={5} />
      <g>
        <path d="M 83 93.2 C 82.3 113.3 117.7 113.3 117 93.2 Q 109.4 82.7 100 89.2 Q 90.7 82.7 83 93.2 Z" className="fill-secondary" />
        <path d="M 92.5 92.9 C 91.8 101.7 108.2 101.7 107.5 92.2 C 106.5 87.1 98 87.1 98.3 91.9 C 99 95.6 103.4 95.3 103.1 92.2" />
        <path d="M 86.4 98.3 Q 91.5 107.9 99.3 107.5 M 113.6 98.3 Q 108.5 107.9 100.7 107.5" />
      </g>
      <g>
        <path d="M 134 89.5 C 133.4 108.4 166.6 108.4 166 89.5 Q 158.8 79.6 150 85.7 Q 141.2 79.6 134 89.5 Z" className="fill-drawing-petal" />
        <path d="M 143 89.2 C 142.3 97.5 157.7 97.5 157 88.6 C 156.1 83.8 148.1 83.8 148.4 88.2 C 149 91.8 153.2 91.4 152.9 88.6" />
        <path d="M 137.2 94.3 Q 142 103.3 149.4 103 M 162.8 94.3 Q 158 103.3 150.6 103" />
      </g>
      <g>
        <path d="M 112 104.1 C 111.4 120.6 140.6 120.6 140 104.1 Q 133.7 95.4 126 100.7 Q 118.3 95.4 112 104.1 Z" className="fill-secondary" />
        <path d="M 119.8 103.8 C 119.3 111.1 132.7 111.1 132.2 103.2 C 131.3 99 124.3 99 124.6 103 C 125.2 106 128.8 105.8 128.5 103.2" />
        <path d="M 114.8 108.3 Q 119 116.1 125.4 115.8 M 137.2 108.3 Q 133 116.1 126.6 115.8" />
      </g>
      <path d="M 66 122 H 194 V 176 H 66 Z" className="fill-kraft-light" />
      <path d="M 66 141 H 194 M 66 159 H 194" />
      <path d="M 76 122 V 176 M 184 122 V 176" />
    </Drawing>
  );
}

/** The bouquet tied with a bow, and the scissors beside it. */
export function ArrangeDrawing() {
  return (
    <Drawing>
      <path d="M 40 176 L 220 176" opacity={0.5} />
      <path d="M 130 132 Q 120 153 114 174" />
      <path d="M 130 132 Q 127 153 124 174" />
      <path d="M 130 132 Q 133 153 136 174" />
      <path d="M 130 132 Q 140 153 146 174" />
      <path d="M 130 132 Q 127 118 124 104" />
      <path d="M 130 132 Q 134 118 138 104" />
      <Leaf x={116} y={108} length={22} turn={200} />
      <Leaf x={144} y={108} length={22} turn={-20} />
      <Leaf x={128} y={104} length={16} turn={120} />
      <path d="M 123.5 52.2 C 122.5 65.2 137.5 65.2 136.5 52.2 L 132.6 56.4 L 130 50.2 L 127.4 56.4 Z" className="fill-drawing-petal" />
      <path d="M 96 61.5 C 95.2 71.5 106.8 71.5 106 61.5 L 103 64.8 L 101 60 L 99 64.8 Z" className="fill-drawing-petal" />
      <Blossom x={160} y={58} size={4.5} />
      <Blossom x={88} y={96} size={5} />
      <Blossom x={172} y={96} size={5} />
      <g>
        <path d="M 96 77.5 C 95.4 96.4 128.6 96.4 128 77.5 Q 120.8 67.6 112 73.7 Q 103.2 67.6 96 77.5 Z" className="fill-secondary" />
        <path d="M 105 77.2 C 104.3 85.5 119.7 85.5 119 76.6 C 118.1 71.8 110.1 71.8 110.4 76.2 C 111 79.8 115.2 79.4 114.9 76.6" />
        <path d="M 99.2 82.3 Q 104 91.3 111.4 91 M 124.8 82.3 Q 120 91.3 112.6 91" />
      </g>
      <g>
        <path d="M 133 75.5 C 132.4 94.4 165.6 94.4 165 75.5 Q 157.8 65.6 149 71.7 Q 140.2 65.6 133 75.5 Z" className="fill-drawing-petal" />
        <path d="M 142 75.2 C 141.3 83.5 156.7 83.5 156 74.6 C 155.1 69.8 147.1 69.8 147.4 74.2 C 148 77.8 152.2 77.4 151.9 74.6" />
        <path d="M 136.2 80.3 Q 141 89.3 148.4 89 M 161.8 80.3 Q 157 89.3 149.6 89" />
      </g>
      <g>
        <path d="M 116 92.1 C 115.4 108.6 144.6 108.6 144 92.1 Q 137.7 83.4 130 88.7 Q 122.3 83.4 116 92.1 Z" className="fill-secondary" />
        <path d="M 123.8 91.8 C 123.3 99.1 136.7 99.1 136.2 91.2 C 135.3 87 128.3 87 128.6 91 C 129.2 94 132.8 93.8 132.5 91.2" />
        <path d="M 118.8 96.3 Q 123 104.1 129.4 103.8 M 141.2 96.3 Q 137 104.1 130.6 103.8" />
      </g>
      <path d="M 130 132 C 116 122 110 138 130 134 C 150 138 144 122 130 132 Z" className="fill-card" />
      <path d="M 129 135 Q 124 146 118 154 M 131 135 Q 137 146 144 152" />
      <g transform="translate(194 164) rotate(-12)">
        <circle cx={0} cy={0} r={4.5} className="fill-card" />
        <circle cx={0} cy={11} r={4.5} className="fill-card" />
        <path d="M 4 2 L 30 9 M 4 9 L 30 3" />
      </g>
    </Drawing>
  );
}

/** The bouquet in its paper cone, with a card. */
export function WrapDrawing() {
  return (
    <Drawing>
      <path d="M 40 176 L 220 176" opacity={0.5} />
      <path d="M 124 52.6 C 123 64.6 137 64.6 136 52.6 L 132.4 56.6 L 130 50.8 L 127.6 56.6 Z" className="fill-drawing-petal" />
      <Blossom x={95} y={80} size={5} />
      <Blossom x={166} y={82} size={5} />
      <g>
        <path d="M 95 71.8 C 94.4 89.5 125.6 89.5 125 71.8 Q 118.3 62.5 110 68.2 Q 101.8 62.5 95 71.8 Z" className="fill-secondary" />
        <path d="M 103.4 71.5 C 102.8 79.3 117.2 79.3 116.6 70.9 C 115.7 66.4 108.2 66.4 108.5 70.6 C 109.1 73.9 113 73.6 112.7 70.9" />
        <path d="M 98 76.3 Q 102.5 84.7 109.4 84.4 M 122 76.3 Q 117.5 84.7 110.6 84.4" />
      </g>
      <g>
        <path d="M 135 69.8 C 134.4 87.5 165.6 87.5 165 69.8 Q 158.3 60.5 150 66.2 Q 141.8 60.5 135 69.8 Z" className="fill-drawing-petal" />
        <path d="M 143.4 69.5 C 142.8 77.3 157.2 77.3 156.6 68.9 C 155.7 64.4 148.2 64.4 148.5 68.6 C 149.1 71.9 153 71.6 152.7 68.9" />
        <path d="M 138 74.3 Q 142.5 82.7 149.4 82.4 M 162 74.3 Q 157.5 82.7 150.6 82.4" />
      </g>
      <g>
        <path d="M 117 82.4 C 116.5 97.7 143.5 97.7 143 82.4 Q 137.2 74.3 130 79.2 Q 122.9 74.3 117 82.4 Z" className="fill-secondary" />
        <path d="M 124.3 82.1 C 123.8 88.9 136.2 88.9 135.7 81.6 C 134.9 77.7 128.4 77.7 128.7 81.3 C 129.2 84.2 132.6 83.9 132.3 81.6" />
        <path d="M 119.6 86.3 Q 123.5 93.5 129.5 93.3 M 140.4 86.3 Q 136.5 93.5 130.5 93.3" />
      </g>
      <path d="M 84 88 L 176 88 L 130 174 Z" className="fill-kraft-light" />
      <path d="M 102 88 L 130 174 M 158 88 L 136 162" />
      <path d="M 148 118 Q 162 126 170 130" />
      <g transform="rotate(8 188 138)">
        <path d="M 170 126 H 206 V 150 H 170 Z" className="fill-card" />
        <path d="M 176 135 H 198 M 176 141 H 192" opacity={0.6} />
      </g>
    </Drawing>
  );
}

/** The front door, a wrapped box and a potted sprig. */
export function DeliverDrawing() {
  return (
    <Drawing>
      <path d="M 30 176 L 230 176" opacity={0.5} />
      <path d="M 124 176 V 82 A 38 38 0 0 1 200 82 V 176" className="fill-paper" />
      <path d="M 134 176 V 86 A 28 28 0 0 1 190 86 V 176" />
      <path d="M 134 128 H 190" opacity={0.6} />
      <circle cx={182} cy={134} r={2.2} className="fill-pomegranate stroke-none" />
      <path d="M 114 176 H 210 V 182 H 114 Z" className="fill-kraft-light" />
      <path d="M 60 140 H 104 V 176 H 60 Z" className="fill-secondary" />
      <path d="M 82 140 V 176 M 60 154 H 104" />
      <path d="M 82 140 C 70 128 66 140 82 140 C 98 140 94 128 82 140 Z" className="fill-card" />
      <path d="M 214 176 L 216 160 H 232 L 234 176 Z" className="fill-kraft-light" />
      <path d="M 224 160 Q 221 148 222 136" />
      <Leaf x={223} y={150} length={12} turn={-40} />
      <Leaf x={223} y={144} length={12} turn={220} />
      <Blossom x={222} y={134} size={3.5} />
    </Drawing>
  );
}
