import { clamp, easeOutCubic } from "@/lib/motion/easing";
import { planGarden, type FlowerKind, type GardenHeight, type GardenStem } from "./garden-plan";

/**
 * Draws a garden and lets it bend (specs/030-home-depth-motion research R7, ported from the mock's
 * `garden.js`), in the line of the step drawings. The stems bend for real: each is one curve, and
 * its leaves and head ride on it. The garden is painted on a row of canvases, so to the browser it is
 * a few flat pictures it can slide about, and only a canvas whose flowers move is painted again: as
 * SVG it was thousands of shapes to follow, which made scrolling heavy. Nothing runs unless
 * something is moving, and while the page or the garden's own row moves the flowers hold as they
 * stand: painting them then made the scroll lag under a mouse. Loaded by `DrawnGarden` only when its place comes near the screen.
 */
type GardenSize = { density: number; size: number; tall: GardenHeight };

export type GardenOptions = {
  /** `back` and `wall` are bare outlines; `front` is coloured in. */
  layer: "back" | "front" | "wall";
  seed: number;
  kinds: readonly FlowerKind[];
  phone: GardenSize;
  desktop: GardenSize;
  /** The share of flowers that open by themselves. */
  open: number;
  /** How far the stems lean from the pointer, and how near it must be, in px. */
  push: number;
  reach: number;
  /** How much of the garden is on the screen when it grows, 0 to 1. */
  startAt: number;
  /** Finished clumps that rise from the ground, on every screen: for a garden that also moves. */
  clumps?: boolean;
  /** The garden's end meets its start: what moves it may stand a canvas one width further on. */
  loops?: boolean;
};

const DEGREES = 180 / Math.PI;
/** A closed bud keeps this much of its petals' spread. */
const CLOSED = 0.04;
/** How long after its last scroll event the page counts as still. */
const STILL_MS = 260;
/** The garden is painted a little at a time, so it never holds the page. */
const PAINT_SLICE_MS = 5;
/** Sharper than this shows no difference in thin lines, and costs a phone four times the memory. */
const MAX_PIXEL_RATIO = 2;
const LINE_WIDTH = 1.05;
/** How far the largest head reaches from its stem's tip, at size 1. */
const HEAD_REACH = 46;
const LEAF_REACH = 24;

/** The theme's colours (globals.css) a garden is painted with. */
const COLOURS = {
  line: "--mullion",
  card: "--card",
  rose: "--secondary",
  petal: "--drawing-petal",
  leaf: "--drawing-leaf",
  kraft: "--kraft-light",
  dot: "--pomegranate",
} as const;
type Colour = keyof typeof COLOURS;
type Palette = Record<Colour, string>;

type Shape = { path: Path2D; fill?: Colour };
type TurningPetal = Shape & {
  /** Its place round the open flower, in degrees. */
  turn: number;
  /** The outer petals of a round flower aren't seen while it is closed. */
  fades: boolean;
};
/** `squeezed` shapes make a rose, which opens by growing wider. */
type Head = { petals?: readonly TurningPetal[]; squeezed?: readonly Shape[]; shapes?: readonly Shape[] };

const line = (path: string, fill?: Colour): Shape => ({ path: new Path2D(path), fill });
function oval(x: number, y: number, rx: number, ry: number, fill: Colour, turn = 0): Shape {
  const path = new Path2D();
  path.ellipse(x, y, rx, ry, turn / DEGREES, 0, Math.PI * 2);
  return { path, fill };
}
const petals = (count: number, rx: number, ry: number, offset: number, fill: Colour): TurningPetal[] =>
  Array.from({ length: count }, (_, index) => {
    const fromMiddle = index - (count - 1) / 2;
    return { ...oval(0, -offset, rx, ry, fill), turn: (fromMiddle * 360) / count, fades: Math.abs(fromMiddle) > 1.2 };
  });

const spikeFlowers = Array.from({ length: 6 }, (_, index) => {
  const side = index % 2 ? 1 : -1;
  return oval(side * (4.6 - index * 0.5), -index * 6.4, 4.1 - index * 0.36, 5.2 - index * 0.42, index % 2 ? "petal" : "rose", side * 28);
});

/** Each flower's head, drawn round its stem's tip. */
const HEADS: Record<FlowerKind, Head> = {
  blossom: { petals: petals(5, 6.2, 9.8, 10.6, "card"), shapes: [oval(0, 0, 3, 3, "dot")] },
  cosmos: {
    petals: petals(9, 4.1, 11.4, 14, "rose"),
    shapes: [oval(0, 0, 4.4, 4.4, "kraft"), line("M-1.6 -1.2h.1M1.5 -1.6h.1M0 1.4h.1")],
  },
  daisy: { petals: petals(12, 2.7, 8.6, 11, "card"), shapes: [oval(0, 0, 4, 4, "kraft")] },
  tulip: {
    petals: [
      { ...line("M0 3C-13 1 -14 -15 -10 -26C-4 -20 1 -11 0 3Z", "petal"), turn: -15, fades: false },
      { ...line("M0 3C13 1 14 -15 10 -26C4 -20 -1 -11 0 3Z", "petal"), turn: 15, fades: false },
    ],
    shapes: [line("M0 3C-9 -4 -8 -19 0 -29C8 -19 9 -4 0 3Z", "rose")],
  },
  rose: {
    squeezed: [
      line("M-17 0C-17.7 20.1 17.7 20.1 17 0Q9.4 -10.5 0 -4Q-9.3 -10.5 -17 0Z", "rose"),
      line("M-7.5 -.3C-8.2 8.5 8.2 8.5 7.5 -1C6.5 -6.1 -2 -6.1 -1.7 -1.3C-1 2.4 3.4 2.1 3.1 -1"),
      line("M-13.6 5.1Q-8.5 14.7 -.7 14.3M13.6 5.1Q8.5 14.7 .7 14.3"),
    ],
  },
  bud: { shapes: [line("M0 2C-9 0 -9 -11 -6 -17L-2.6 -12L0 -19L2.6 -12L6 -17C9 -11 9 0 0 2Z", "petal")] },
  spike: { shapes: [...spikeFlowers, oval(0, -40, 1.9, 3.4, "petal")] },
  billy: {
    shapes: [
      oval(0, -8, 8.6, 8.6, "kraft"),
      line("M-4 -11.6h.1M0 -13.4h.1M4 -11h.1M-5 -7h.1M-1 -9h.1M3.4 -6.6h.1M-2.4 -3.6h.1M1.6 -2.8h.1"),
    ],
  },
  sprig: { shapes: [line("M0 2C-7 -4 -6 -14 0 -20C6 -14 7 -4 0 2Z", "leaf")] },
  grass: {},
};
const LEAF = [line("M0 0Q9 -6.4 21 0Q9 6.4 0 0Z", "leaf"), line("M0 0H16")];
const SMALL_LEAF = [line("M0 0Q6 -6.6 14 0Q6 6.6 0 0Z", "leaf")];

/** One flower: its plan and how it stands now, and how it stood when last painted. */
type Flower = {
  stem: GardenStem;
  leaves: readonly { at: number; turn: number; size: number }[];
  /** How far it is pushed over. */
  bend: number;
  paintedBend: number;
  grown: number;
  paintedGrown: number;
  bloom: number;
  bloomTo: number;
  paintedBloom: number;
  /** When it starts to grow, in ms after the garden does. */
  wait: number;
  bornAt: number;
};

/** A strip of the garden with its own flowers, just large enough for them however they bend. */
type Tile = { canvas: HTMLCanvasElement; brush: CanvasRenderingContext2D | null; flowers: Flower[]; left: number; top: number; ratio: number };

function planFlower(stem: GardenStem, grown: number, still: boolean): Flower {
  const isSprig = stem.kind === "sprig";
  const leafPlaces =
    stem.kind === "grass"
      ? []
      : isSprig
        ? [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]
        : [0.3 + stem.chance * 0.12, 0.52 + stem.chance * 0.1];
  const bloom = still || stem.opensAlone ? 1 : CLOSED;
  return {
    stem,
    leaves: leafPlaces.map((at, index) => ({
      at,
      turn: (index % 2 ? 1 : -1) * (isSprig ? 52 : 34 + stem.chance * 14),
      size: stem.size * (isSprig ? 0.8 * (1.15 - at * 0.55) : 0.95),
    })),
    bend: 0,
    paintedBend: 0,
    grown,
    paintedGrown: grown,
    bloom,
    bloomTo: bloom,
    paintedBloom: bloom,
    wait: 0,
    bornAt: 0,
  };
}

/** Where a stem ends when it is `height` high and leans by `angle`. */
function tipOf(stem: GardenStem, ground: number, height: number, angle: number) {
  return { x: stem.x + Math.sin(angle) * height * 0.86, y: ground - Math.cos(angle * 0.7) * height };
}

/** `fills` is false for the bare outlines of a garden in the background. */
function paintFlower(brush: CanvasRenderingContext2D, flower: Flower, ground: number, colours: Palette, fills: boolean) {
  const { stem, grown, bloom } = flower;
  if (grown === 0) return;
  const height = stem.height * (0.16 + 0.84 * grown);
  const tip = tipOf(stem, ground, height, stem.lean + flower.bend);
  const curveX = stem.x + Math.sin(stem.lean * 0.3) * height * 0.3;
  const curveY = ground - height * 0.56;
  const alpha = clamp(grown * 8);

  const paint = ({ path, fill }: Shape) => {
    if (fill && (fills || fill === "dot")) {
      brush.fillStyle = colours[fill];
      brush.fill(path);
    }
    if (fill !== "dot") brush.stroke(path);
  };
  /** Paints moved to a place, turned (in degrees) and scaled. */
  const paintAt = (x: number, y: number, turn: number, scaleX: number, scaleY: number, run: () => void) => {
    brush.save();
    brush.translate(x, y);
    brush.rotate(turn / DEGREES);
    brush.scale(scaleX, scaleY);
    run();
    brush.restore();
  };

  brush.globalAlpha = alpha;
  brush.beginPath();
  brush.moveTo(stem.x, ground);
  brush.quadraticCurveTo(curveX, curveY, tip.x, tip.y);
  brush.stroke();

  for (const { at, turn, size } of flower.leaves) {
    const scale = size * clamp((grown - at * 0.7) / 0.3);
    if (scale === 0) continue;
    const rest = 1 - at;
    const x = rest * rest * stem.x + 2 * rest * at * curveX + at * at * tip.x;
    const y = rest * rest * ground + 2 * rest * at * curveY + at * at * tip.y;
    const along =
      Math.atan2(
        2 * rest * (curveY - ground) + 2 * at * (tip.y - curveY),
        2 * rest * (curveX - stem.x) + 2 * at * (tip.x - curveX),
      ) * DEGREES;
    paintAt(x, y, along + turn, scale, scale, () => (stem.kind === "sprig" ? SMALL_LEAF : LEAF).forEach(paint));
  }

  const headSize = stem.size * (0.3 + 0.7 * grown);
  if (headSize === 0) return;
  const { petals: turning = [], squeezed = [], shapes = [] } = HEADS[stem.kind];
  const tipAngle = Math.atan2(tip.x - curveX, curveY - tip.y) * DEGREES;
  paintAt(tip.x, tip.y, tipAngle + stem.tilt, headSize, headSize, () => {
    for (const petal of turning) {
      const seen = petal.fades ? clamp((bloom - 0.12) / 0.3) : 1;
      if (seen === 0) continue;
      brush.globalAlpha = alpha * seen;
      paintAt(0, 0, petal.turn * (0.1 + 0.9 * bloom), 1, 1, () => paint(petal));
    }
    brush.globalAlpha = alpha;
    if (squeezed.length > 0) {
      paintAt(0, -13, 0, 0.6 + 0.4 * bloom, 1.1 - 0.1 * bloom, () => squeezed.forEach(paint));
    }
    shapes.forEach(paint);
  });
}

/**
 * Grows a garden inside `host`, which gives it its size, and returns what removes it. The flowers
 * answer the pointer over `area`. With `still` it is drawn once, grown and open.
 */
export function growGarden(host: HTMLElement, area: HTMLElement, options: GardenOptions, still: boolean): () => void {
  // On touch screens nothing is redrawn while the page scrolls: finished clumps rise from the
  // ground, and only a tap bends them.
  const touch = !still && window.matchMedia("(hover: none)").matches;
  const rises = touch || (options.clumps === true && !still);
  const desktop = window.matchMedia("(width >= 64rem)");
  const cleanups: (() => void)[] = [];
  const timers = new Set<number>();

  let width = 0;
  let height = 0;
  /** The stems' feet: just under the edge, so none ends in the air. */
  let ground = 0;
  let tiles: Tile[] = [];
  let flowers: Flower[] = [];
  let colours: Palette | undefined;
  const fills = options.layer === "front";
  let grown = still || rises ? 1 : 0;
  let started = false;
  let onScreen = false;
  /** Whether every tile is painted; it grows only then. */
  let painted = false;
  let paintTimer = 0;
  let frame = 0;
  let lastFrame = 0;
  /** Where the pointer is in the window. */
  let pointerX = 0;
  let pointerY = 0;
  /** 0 to 1: how much the pointer is felt, easing to `pointerWanted`. */
  let pointerFelt = 0;
  let pointerWanted = 0;

  if (rises) host.dataset.clumps = "";

  function paintTile({ canvas, brush, flowers: own, left, top, ratio }: Tile) {
    if (!brush || !colours) return;
    brush.setTransform(1, 0, 0, 1, 0, 0);
    brush.clearRect(0, 0, canvas.width, canvas.height);
    brush.setTransform(ratio, 0, 0, ratio, -left * ratio, -top * ratio);
    brush.lineWidth = LINE_WIDTH;
    brush.lineCap = "round";
    brush.lineJoin = "round";
    brush.strokeStyle = colours.line;
    for (const flower of own) {
      paintFlower(brush, flower, ground, colours, fills);
      flower.paintedBend = flower.bend;
      flower.paintedGrown = flower.grown;
      flower.paintedBloom = flower.bloom;
    }
  }

  /** A canvas round the places its flowers can reach. */
  function placeTile(own: Flower[], wait: number): Tile {
    let left = Infinity;
    let right = -Infinity;
    let top = height;
    for (const { stem } of own) {
      const head = HEAD_REACH * stem.size;
      const leaf = LEAF_REACH * stem.size + 4;
      left = Math.min(left, stem.x - leaf);
      right = Math.max(right, stem.x + leaf);
      for (const bend of still ? [0] : [-options.push, 0, options.push]) {
        const tip = tipOf(stem, ground, stem.height, stem.lean + bend);
        left = Math.min(left, tip.x - Math.max(head, leaf));
        right = Math.max(right, tip.x + Math.max(head, leaf));
        top = Math.min(top, tip.y - Math.max(head, leaf));
      }
    }
    left = Math.floor(left);
    top = Math.floor(top);
    const canvas = document.createElement("canvas");
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    const tileWidth = Math.ceil(right) - left;
    const tileHeight = Math.max(1, height - top);
    canvas.width = Math.round(tileWidth * ratio);
    canvas.height = Math.round(tileHeight * ratio);
    canvas.style.cssText = `left:${left}px;width:${tileWidth}px;height:${tileHeight}px;--wait:${wait * 110}ms`;
    return { canvas, brush: canvas.getContext("2d"), flowers: own, left, top, ratio };
  }

  function build() {
    if (host.clientWidth === width && host.clientHeight === height) return;
    width = host.clientWidth;
    height = host.clientHeight;
    ground = height + 4;
    host.replaceChildren();
    window.clearTimeout(paintTimer);
    painted = false;
    flowers = [];
    tiles = [];
    if (width === 0 || height === 0) return;
    const style = getComputedStyle(host);
    colours = Object.fromEntries(
      Object.entries(COLOURS).map(([name, token]) => [name, style.getPropertyValue(token)]),
    ) as Palette;
    const size = desktop.matches ? options.desktop : options.phone;
    const stems = planGarden({ ...size, seed: options.seed, kinds: options.kinds, open: options.open, width, height });
    flowers = stems.map((stem) => planFlower(stem, grown, still));
    const tileCount = Math.max(1, Math.round(width / (rises ? 240 : 320)));
    for (let index = 0; index < tileCount; index++) {
      const own = flowers.filter(
        ({ stem }) => Math.min(tileCount - 1, Math.floor((stem.x / width) * tileCount)) === index,
      );
      if (own.length === 0) continue;
      tiles.push(placeTile(own, options.clumps ? index % 4 : Math.abs(index - (tileCount - 1) / 2)));
    }
    host.append(...tiles.map(({ canvas }) => canvas));
    let next = 0;
    const paintSome = () => {
      const until = performance.now() + PAINT_SLICE_MS;
      while (next < tiles.length && performance.now() < until) paintTile(tiles[next++]);
      if (next < tiles.length) {
        paintTimer = window.setTimeout(paintSome, 16);
        return;
      }
      painted = true;
      if (onScreen && !started) grow();
    };
    paintSome();
  }

  /** Where `x` stands nearest to `place` in a garden that goes round. */
  function nearest(x: number, place: number) {
    return x - width * Math.round((x - place) / width);
  }

  function step(now: number) {
    const elapsed = Math.min(40, now - lastFrame || 16);
    lastFrame = now;
    let moving = false;
    const bendShare = 1 - Math.exp(-elapsed / 230);
    const bloomShare = 1 - Math.exp(-elapsed / 420);
    const box = host.getBoundingClientRect();
    const isSeen = box.bottom > 0 && box.top < window.innerHeight;
    const holds = stillIn() > 0;
    const leans = isSeen && !holds;
    if (leans) pointerFelt += (pointerWanted - pointerFelt) * (1 - Math.exp(-elapsed / 170));
    const overX = pointerX - box.left;
    const overY = pointerY - box.top;
    // Only a garden wider than the screen has flowers beside it.
    const isWide = width > window.innerWidth;
    const screenStart = isWide ? -box.left - 60 : 0;
    const screenEnd = isWide ? screenStart + window.innerWidth + 120 : width;
    for (const flower of flowers) {
      const { stem } = flower;
      const x = options.loops ? nearest(stem.x, (screenStart + screenEnd) / 2) : stem.x;
      if (x < screenStart || x > screenEnd) continue;
      if (flower.grown < 1) {
        flower.bornAt ||= now + flower.wait;
        flower.grown = easeOutCubic((now - flower.bornAt) / 1300);
        moving = true;
      }
      if (!leans) continue;
      // Flowers part round the pointer: those on its left lean left, those on its right lean right.
      const distance = x - overX;
      const nearness = Math.exp(-(distance * distance) / (options.reach * options.reach));
      const level = clamp((overY - (ground - stem.height - 70)) / 60);
      const push = nearness * level * Math.min(1, Math.abs(distance) / 22) * options.push;
      const bendTo = pointerFelt * push * (distance < 0 ? -1 : 1);
      const left = bendTo - flower.bend;
      flower.bend += left * bendShare;
      if (Math.abs(left) > 0.0016) moving = true;
      if (stem.canOpen) {
        if (pointerFelt > 0.3 && level > 0 && Math.abs(distance) < 84) flower.bloomTo = 1;
        const closed = flower.bloomTo - flower.bloom;
        if (Math.abs(closed) > 0.004) {
          flower.bloom += closed * bloomShare;
          moving = true;
        } else {
          flower.bloom = flower.bloomTo;
        }
      }
    }
    for (const tile of tiles) {
      const changed = tile.flowers.some(
        (flower) =>
          flower.grown !== flower.paintedGrown ||
          flower.bloom !== flower.paintedBloom ||
          Math.abs(flower.bend - flower.paintedBend) > 0.0008,
      );
      if (changed) paintTile(tile);
    }
    if (holds) wakeOnceStill();
    else if (leans && Math.abs(pointerWanted - pointerFelt) > 0.004) moving = true;
    if (painted && flowers.every((flower) => flower.grown === 1)) grown = 1;
    frame = moving ? requestAnimationFrame(step) : 0;
  }

  function wake() {
    // Before it has started, the pointer must not make it grow where nobody sees it.
    if (frame || !started) return;
    if (grown === 1 && stillIn() > 0) return wakeOnceStill();
    lastFrame = performance.now();
    frame = requestAnimationFrame(step);
  }

  function later(run: () => void, delay: number) {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      run();
    }, delay);
    timers.add(timer);
  }

  function listen<Name extends keyof HTMLElementEventMap>(name: Name, run: (event: HTMLElementEventMap[Name]) => void) {
    area.addEventListener(name, run);
    cleanups.push(() => area.removeEventListener(name, run));
  }

  let lastScroll = -STILL_MS;
  /** How long until the page may count as still, in ms. A row that moves by itself says so (`data-moving`). */
  function stillIn() {
    return Math.max(STILL_MS - (performance.now() - lastScroll), area.dataset.moving === undefined ? 0 : 100);
  }
  /** Runs once the page has stopped scrolling. */
  function whenStill(run: () => void) {
    const left = stillIn();
    if (left > 0) later(() => whenStill(run), left + 20);
    else run();
  }

  let waits = false;
  function wakeOnceStill() {
    if (waits) return;
    waits = true;
    whenStill(() => {
      waits = false;
      wake();
    });
  }

  function grow() {
    if (still) return;
    started = true;
    if (rises) {
      host.dataset.risen = "";
      if (!touch) return;
      for (const flower of flowers) {
        if (flower.bloomTo === 1) continue;
        later(
          () =>
            whenStill(() => {
              flower.bloomTo = 1;
              wake();
            }),
          900 + flower.stem.chance * 1600,
        );
      }
      return;
    }
    // From the middle outward.
    for (const flower of flowers) {
      flower.wait = (Math.abs(flower.stem.x - width / 2) / width) * 900 + flower.stem.chance * 320;
    }
    wake();
  }

  build();
  // Built again once the window has stopped changing size, not at every step of the way.
  let resized = 0;
  const sizes = new ResizeObserver(() => {
    window.clearTimeout(resized);
    resized = window.setTimeout(build, 150);
  });
  sizes.observe(host);
  cleanups.push(() => {
    sizes.disconnect();
    window.clearTimeout(resized);
  });

  if (!still) {
    const note = () => {
      lastScroll = performance.now();
    };
    window.addEventListener("scroll", note, { passive: true });
    cleanups.push(() => window.removeEventListener("scroll", note));

    const watch = new IntersectionObserver(
      (entries) => {
        onScreen = entries.at(-1)?.isIntersecting ?? false;
        if (onScreen && painted && !started) grow();
      },
      { threshold: options.startAt },
    );
    watch.observe(host);
    cleanups.push(() => watch.disconnect());

    const feel = (event: MouseEvent) => {
      if (!started) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      pointerWanted = 1;
      wake();
    };
    const leave = () => {
      pointerWanted = 0;
      wake();
    };
    if (touch) {
      listen("click", (event) => {
        feel(event);
        later(leave, 700);
      });
    } else {
      listen("pointermove", feel);
      listen("pointerdown", feel);
      listen("pointerleave", leave);
      listen("pointercancel", leave);
    }
  }

  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(paintTimer);
    for (const timer of timers) window.clearTimeout(timer);
    for (const cleanup of cleanups) cleanup();
    host.replaceChildren();
    delete host.dataset.clumps;
    delete host.dataset.risen;
  };
}
