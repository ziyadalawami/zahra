/**
 * Where each drawn flower stands (specs/030-home-depth-motion data-model.md §5, ported from the
 * mock's `garden.js`). Pure: the same input always gives the same garden, so it looks the same on
 * every visit and after every resize back to the same width.
 */
export type FlowerKind =
  | "blossom"
  | "cosmos"
  | "daisy"
  | "tulip"
  | "rose"
  | "bud"
  | "spike"
  | "billy"
  | "sprig"
  | "grass";

/** The kinds drawn with petals that open; the others have one shape. */
const OPENING_KINDS: ReadonlySet<FlowerKind> = new Set(["blossom", "cosmos", "daisy", "tulip", "rose"]);

/**
 * How tall the garden is across its width, in px: `[at the edges, in the middle]`, or a function of
 * the place across (0 to 1) and the garden's size.
 */
export type GardenHeight = readonly [edge: number, middle: number] | ((share: number, width: number, height: number) => number);

export type GardenPlanInput = {
  seed: number;
  width: number;
  height: number;
  /** Stems per 100 px. */
  density: number;
  kinds: readonly FlowerKind[];
  /** Size of the flower heads. */
  size: number;
  tall: GardenHeight;
  /** The share of flowers that open by themselves; the others wait, closed, for the pointer. */
  open: number;
};

export type GardenStem = {
  kind: FlowerKind;
  /** Where it stands, in px from the left. */
  x: number;
  height: number;
  /** How far the stem leans, in radians. */
  lean: number;
  /** How far the head turns on its stem, in degrees. */
  tilt: number;
  size: number;
  /** 0 to 1: spreads the leaves and the timing, so no two flowers match. */
  chance: number;
  canOpen: boolean;
  opensAlone: boolean;
};

/** Anything shorter would be a stub at the ground. */
const SHORTEST_STEM = 26;

/** A repeatable row of numbers from 0 to 1 (Lehmer generator). */
function numbersFrom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function heightAt(tall: GardenHeight, share: number, width: number, height: number): number {
  if (typeof tall === "function") return tall(share, width, height);
  const [edge, middle] = tall;
  return middle + (edge - middle) * (Math.abs(share - 0.5) * 2) ** 2.1;
}

/** The stems, tallest first, so shorter ones are drawn in front. */
export function planGarden({ seed, width, height, density, kinds, size, tall, open }: GardenPlanInput): GardenStem[] {
  const next = numbersFrom(seed);
  const count = Math.round((width / 100) * density);
  const stems: GardenStem[] = [];
  for (let index = 0; index < count; index++) {
    const share = (index + 0.5 + (next() - 0.5) * 0.9) / count;
    const kind = kinds[Math.floor(next() * kinds.length)];
    const stemHeight = heightAt(tall, share, width, height) * (0.72 + next() * 0.4);
    if (kind === undefined || stemHeight < SHORTEST_STEM) continue;
    const lean = (next() - 0.5) * 0.34;
    const tilt = (next() - 0.5) * 22;
    const headSize = size * (0.8 + next() * 0.42) * (kind === "grass" ? 0 : 1);
    const chance = next();
    const canOpen = OPENING_KINDS.has(kind);
    stems.push({
      kind,
      x: share * width,
      height: stemHeight,
      lean,
      tilt,
      size: headSize,
      chance,
      canOpen,
      opensAlone: !canOpen || chance < open,
    });
  }
  return stems.sort((a, b) => b.height - a.height);
}
