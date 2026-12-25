import type { CSSProperties, ReactNode } from "react";

/**
 * The four fine-line drawings of "How a bouquet is made" (specs/025-home-and-story research R9;
 * specs/030-home-depth-motion research R12, mock `ink.js`): one pomegranate line, filled from the
 * design tokens, in parts that can each show the step (`Move` and the `ink-*` classes, played by
 * `StepStage`). They only decorate the steps they sit beside, so they are hidden from assistive
 * tech. The parent sets their width.
 */
function Drawing({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="34 40 206 146"
      aria-hidden="true"
      focusable="false"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="ink block h-auto w-full overflow-visible"
    >
      {children}
    </svg>
  );
}

type MoveProps = {
  /** Its place in the order of the scene. */
  order?: number;
  x?: number;
  y?: number;
  turn?: number;
  /** The point it turns round. */
  from: readonly [x: number, y: number];
  children: ReactNode;
};

/** A part that shifts and turns while its step plays. */
function Move({ order = 0, x = 0, y = 0, turn = 0, from, children }: MoveProps) {
  const style = {
    "--i": order,
    "--x": `${x}px`,
    "--y": `${y}px`,
    "--r": `${turn}deg`,
    transformOrigin: `${from[0]}px ${from[1]}px`,
  } as CSSProperties;
  return (
    <g className="ink-move" style={style}>
      {children}
    </g>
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
    <g className="ink-spin" style={{ transformOrigin: `${x}px ${y}px` }}>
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

/** An open rose: `x` is its centre, `y` the height of its outer edge. */
function Rose({ x, y, width, className }: { x: number; y: number; width: number; className: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${width / 34})`}>
      <path d="M -17 0 C -17.7 20.1 17.7 20.1 17 0 Q 9.4 -10.5 0 -4 Q -9.3 -10.5 -17 0 Z" className={className} />
      <path d="M -7.5 -0.3 C -8.2 8.5 8.2 8.5 7.5 -1 C 6.5 -6.1 -2 -6.1 -1.7 -1.3 C -1 2.4 3.4 2.1 3.1 -1" />
      <path d="M -13.6 5.1 Q -8.5 14.7 -0.7 14.3 M 13.6 5.1 Q 8.5 14.7 0.7 14.3" />
    </g>
  );
}

/** A closed bud, placed like `Rose`. */
function Bud({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${width / 14})`}
      d="M -7 0 C -8.1 14 8.1 14 7 0 L 2.8 4.6 L 0 -2.1 L -2.8 4.6 Z"
      className="fill-drawing-petal"
    />
  );
}

/** A bow, opening from its knot at `x`, `y`. */
function Bow({ x, y, d }: { x: number; y: number; d: string }) {
  return (
    <g className="ink-bow" style={{ transformOrigin: `${x}px ${y}px` }}>
      <path d={d} className="fill-card" />
    </g>
  );
}

/** A crate of fresh stems: they come up out of it, one higher than the rest. */
export function PickDrawing() {
  return (
    <Drawing>
      <path d="M 40 176 L 220 176" opacity={0.5} />
      <Move order={1} x={-4} y={-9} turn={-7} from={[80, 160]}>
        <path d="M 80 111 Q 79 138 80 164" />
        <Blossom x={80} y={106} size={5.5} />
      </Move>
      <Move order={4} x={4} y={-10} turn={7} from={[186, 160]}>
        <path d="M 186 113 Q 187 138 186 164" />
        <Blossom x={186} y={108} size={5} />
      </Move>
      <Move order={3} x={3} y={-13} turn={5} from={[168, 160]}>
        <path d="M 168 164 V 124 Q 171 104 168 84" />
        <Leaf x={166} y={116} length={22} turn={-25} />
        <Bud x={168} y={75.1} width={11} />
      </Move>
      <Move y={-30} turn={-3} from={[124, 160]}>
        <path d="M 124 170 V 124 Q 126 101 124 78" />
        <Bud x={124} y={65.7} width={14} />
      </Move>
      <Move order={2} x={-3} y={-12} turn={-5} from={[100, 160]}>
        <path d="M 104 164 V 124 Q 99 112 100 100" />
        <Leaf x={92} y={116} length={22} turn={205} />
        <Rose x={100} y={93.2} width={34} className="fill-secondary" />
      </Move>
      <Move order={1} x={2} y={-16} turn={4} from={[150, 160]}>
        <path d="M 150 164 V 124 Q 153 110 150 96" />
        <Leaf x={136} y={104} length={18} turn={-50} />
        <Rose x={150} y={89.5} width={32} className="fill-drawing-petal" />
      </Move>
      <Move order={3} y={-5} from={[126, 160]}>
        <Rose x={126} y={104.1} width={28} className="fill-secondary" />
      </Move>
      <path d="M 66 122 H 194 V 176 H 66 Z" className="fill-kraft-light" />
      <path d="M 66 141 H 194 M 66 159 H 194" />
      <path d="M 76 122 V 176 M 184 122 V 176" />
    </Drawing>
  );
}

/** The bouquet tied with a bow, and the scissors: the stems fan open, the bow opens, the blades close. */
export function ArrangeDrawing() {
  const knot = [130, 132] as const;
  return (
    <Drawing>
      <path d="M 40 176 L 220 176" opacity={0.5} />
      <Move order={1} turn={9} from={[130, 133]}>
        <path d="M 130 132 Q 120 153 114 174" />
      </Move>
      <Move order={1} turn={3} from={[130, 133]}>
        <path d="M 130 132 Q 127 153 124 174" />
      </Move>
      <Move order={1} turn={-3} from={[130, 133]}>
        <path d="M 130 132 Q 133 153 136 174" />
      </Move>
      <Move order={1} turn={-9} from={[130, 133]}>
        <path d="M 130 132 Q 140 153 146 174" />
      </Move>
      <Move order={2} turn={-9} from={knot}>
        <Blossom x={88} y={96} size={5} />
        <Bud x={101} y={61.5} width={10} />
      </Move>
      <Move order={2} turn={9} from={knot}>
        <Blossom x={172} y={96} size={5} />
        <Blossom x={160} y={58} size={4.5} />
      </Move>
      <Move order={1} y={-5} from={knot}>
        <Bud x={130} y={52.2} width={13} />
        <Leaf x={128} y={104} length={16} turn={120} />
      </Move>
      <Move turn={-6} from={knot}>
        <path d="M 130 132 Q 127 118 124 104" />
        <Leaf x={116} y={108} length={22} turn={200} />
        <Rose x={112} y={77.5} width={32} className="fill-secondary" />
      </Move>
      <Move turn={6} from={knot}>
        <path d="M 130 132 Q 134 118 138 104" />
        <Leaf x={144} y={108} length={22} turn={-20} />
        <Rose x={149} y={75.5} width={32} className="fill-drawing-petal" />
      </Move>
      <Rose x={130} y={92.1} width={28} className="fill-secondary" />
      <Bow x={130} y={133} d="M 130 132 C 116 122 110 138 130 134 C 150 138 144 122 130 132 Z" />
      <path d="M 129 135 Q 124 146 118 154 M 131 135 Q 137 146 144 152" />
      <g transform="translate(194 164) rotate(-12)">
        <Blade turn={13} hole={0} d="M 4 2 L 30 9" />
        <Blade turn={-13} hole={11} d="M 4 9 L 30 3" />
      </g>
    </Drawing>
  );
}

/** Half of the scissors, with the height of its finger hole. */
function Blade({ turn, hole, d }: { turn: number; hole: number; d: string }) {
  return (
    <g className="ink-blade" style={{ "--snip": `${turn}deg`, transformOrigin: "17px 5.8px" } as CSSProperties}>
      <circle cx={0} cy={hole} r={4.5} className="fill-card" />
      <path d={d} />
    </g>
  );
}

/** The bouquet settling down into its paper cone, with a card that swings on its string. */
export function WrapDrawing() {
  const heart = [130, 120] as const;
  return (
    <Drawing>
      <path d="M 40 176 L 220 176" opacity={0.5} />
      <Move y={-15} from={heart}>
        <Move order={1} x={-3} turn={-7} from={heart}>
          <Blossom x={95} y={80} size={5} />
          <Rose x={110} y={71.8} width={30} className="fill-secondary" />
        </Move>
        <Move order={1} x={3} turn={7} from={heart}>
          <Blossom x={166} y={82} size={5} />
          <Rose x={150} y={69.8} width={30} className="fill-drawing-petal" />
        </Move>
        <Bud x={130} y={52.6} width={12} />
        <Rose x={130} y={82.4} width={26} className="fill-secondary" />
        <path d="M 118 100 L 126 140 M 142 100 L 134 140 M 130 100 V 140" />
      </Move>
      <path d="M 84 88 L 176 88 L 130 174 Z" className="fill-kraft-light" />
      <path d="M 102 88 L 130 174 M 158 88 L 136 162" />
      <g className="ink-swing" style={{ transformOrigin: "148px 118px" }}>
        <path d="M 148 118 Q 162 126 170 130" />
        <g transform="rotate(8 188 138)">
          <path d="M 170 126 H 206 V 150 H 170 Z" className="fill-card" />
          <path d="M 176 135 H 198 M 176 141 H 192" opacity={0.6} />
        </g>
      </g>
    </Drawing>
  );
}

/** The front door, which opens on a warm hall, a wrapped box and a potted sprig. */
export function DeliverDrawing() {
  return (
    <Drawing>
      <path d="M 30 176 L 230 176" opacity={0.5} />
      <path d="M 124 176 V 82 A 38 38 0 0 1 200 82 V 176" className="fill-paper" />
      <path d="M 134 176 V 86 A 28 28 0 0 1 190 86 V 176 Z" className="fill-drawing-hall" />
      <g className="ink-door" style={{ transformOrigin: "134px 176px" }}>
        <path d="M 134 176 V 86 A 28 28 0 0 1 190 86 V 176" className="fill-paper" />
        <path d="M 134 128 H 190" opacity={0.6} />
        <circle cx={182} cy={134} r={2.2} className="fill-pomegranate stroke-none" />
      </g>
      <path d="M 114 176 H 210 V 182 H 114 Z" className="fill-kraft-light" />
      <Move order={1} x={10} from={[82, 176]}>
        <path d="M 60 140 H 104 V 176 H 60 Z" className="fill-secondary" />
        <path d="M 82 140 V 176 M 60 154 H 104" />
        <Bow x={82} y={140} d="M 82 140 C 70 128 66 140 82 140 C 98 140 94 128 82 140 Z" />
      </Move>
      <path d="M 214 176 L 216 160 H 232 L 234 176 Z" className="fill-kraft-light" />
      <Move order={2} turn={9} from={[224, 160]}>
        <path d="M 224 160 Q 221 148 222 136" />
        <Leaf x={223} y={150} length={12} turn={-40} />
        <Leaf x={223} y={144} length={12} turn={220} />
        <Blossom x={222} y={134} size={3.5} />
      </Move>
    </Drawing>
  );
}
