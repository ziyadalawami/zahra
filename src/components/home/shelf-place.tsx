"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useHydrated } from "@/components/admin/use-hydrated";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import type { ShelfFlower, ShelfPlaceId, ShelfVase } from "@/lib/home/shelf-flowers";
import { clamp, easeOutCubic, easeOutQuint, lerp } from "@/lib/motion/easing";
import { useMotionWelcome } from "@/lib/motion/use-motion";
import { whenIdle } from "@/lib/motion/when-idle";

export type ShelfItem = {
  slug: string;
  name: string;
  /** The price, drawn by the server (`Price`). */
  price: ReactNode;
  /** The button's name: the product and what a press does. */
  swapLabel: string;
  /** Read out after a press. */
  nowLabel: string;
  flower: ShelfFlower;
};

type ShelfPlaceProps = {
  place: ShelfPlaceId;
  vase: ShelfVase | null;
  /** What stands here, one after another; never empty. */
  items: readonly ShelfItem[];
  /** Its place in the row, so the flowers arrive one after another. */
  order: number;
};

/** The mock's timing (specs/030-home-depth-motion contracts/sections.md "The shelf"), in ms. */
const TOSS_MS = 500;
const GROW_MS = 700;
const GROW_DELAY_MS = 190;
const FIRST_GROW_MS = 950;
const FIRST_GROW_DELAY_MS = 120;
const FIRST_GROW_STAGGER_MS = 110;
const TAG_CHANGE_MS = 150;
const TAG_SWING_MS = 900;
const FADE_MS = 160;
/** How much of a place is on the screen when its flower grows, so nobody passes an empty vase. */
const GROWS_AT = 0.15;

/** The site's `--ease-out` and `--ease-photo` (globals.css), for the Web Animations API. */
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const EASE_PHOTO = "cubic-bezier(0.33, 1, 0.68, 1)";
/** The thrown flower falls, so its last part speeds up. */
const EASE_FALL = "cubic-bezier(0.55, 0.06, 0.68, 0.19)";

const PICTURE_SIZES = "(min-width: 1024px) 320px, 190px";

/** The stem shoots up first, then the bouquet opens out. Small steps, so the two run as one. */
function growKeyframes(from: number): Keyframe[] {
  return Array.from({ length: 25 }, (_, index) => {
    const time = index / 24;
    const up = easeOutQuint(clamp(time / 0.78));
    const out = easeOutCubic(clamp((time - 0.08) / 0.92));
    return {
      transform: `rotate(${((1 - out) * 5).toFixed(2)}deg) scale(${lerp(from, 1, out).toFixed(3)}, ${lerp(from, 1, up).toFixed(3)})`,
      opacity: clamp(time * 9),
    };
  });
}

/** A pot is set down; it doesn't grow. */
const SETTLE_KEYFRAMES: Keyframe[] = Array.from({ length: 21 }, (_, index) => {
  const time = easeOutQuint(index / 20);
  return {
    transform: `translateY(${((1 - time) * -16).toFixed(1)}%) rotate(${((1 - time) * -4).toFixed(2)}deg) scale(${lerp(0.9, 1, time).toFixed(3)})`,
    opacity: clamp(index / 6),
  };
});

function tossKeyframes(from: string, turn: number): Keyframe[] {
  return [
    { transform: from === "none" ? "translate(0, 0) rotate(0deg) scale(1)" : from, easing: EASE_OUT },
    { transform: `translate(${turn * 9}%, -25%) rotate(${turn * -9}deg) scale(0.84)`, offset: 0.36, easing: EASE_FALL },
    { transform: `translate(${turn * 38}%, 66%) rotate(${turn * 58}deg) scale(0.46)` },
  ];
}

type FlowerProps = {
  flower: ShelfFlower;
  vase: ShelfVase | null;
  /** Which way it is thrown, 1 or -1. */
  turn: number;
  leaving: boolean;
  hidden: boolean;
  /** How it comes in, once: after a press, or when the shelf is first seen. */
  arrival: "swap" | "first" | undefined;
  order: number;
  onGone: () => void;
};

/** One cut-out standing in its vase, and how it comes and goes. */
function Flower({ flower, vase, turn, leaving, hidden, arrival, order, onGone }: FlowerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const moves = useMotionWelcome();
  const isPot = vase === null;

  // Before the first paint, so a new flower is never seen standing before it grows.
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || !arrival) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      if (arrival === "swap") element.animate([{ opacity: 0 }, { opacity: 1 }], FADE_MS);
      return;
    }
    const first = arrival === "first";
    element.animate(isPot ? SETTLE_KEYFRAMES : growKeyframes(first ? 0.1 : 0.14), {
      duration: first ? FIRST_GROW_MS : GROW_MS,
      delay: first ? FIRST_GROW_DELAY_MS + order * FIRST_GROW_STAGGER_MS : GROW_DELAY_MS,
      fill: "backwards",
    });
  }, [arrival, isPot, order]);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || !leaving) return;
    // From wherever it is, so a quick second press throws a flower that is still growing.
    const from = getComputedStyle(element).transform;
    for (const animation of element.getAnimations()) animation.cancel();
    const toss = element.animate(tossKeyframes(from, turn), { duration: TOSS_MS, fill: "forwards" });
    toss.onfinish = onGone;
    return () => {
      toss.onfinish = null;
    };
    // The throw starts once; later renders must not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving]);

  const { picture, shadow, height, dip, axis } = flower;
  return (
    <span className="shelf-layer" data-leaving={leaving || undefined}>
      <span
        ref={ref}
        className="shelf-flower"
        data-hidden={(hidden && moves) || undefined}
        style={
          {
            "--h": height,
            "--ratio": picture.width / picture.height,
            "--axis": axis,
            "--dip": dip,
            "--foot": vase ? vase.height - vase.mouth - dip : 0,
          } as CSSProperties
        }
      >
        <span data-sway={isPot ? undefined : ""} className="shelf-sway">
          <Image src={shadow} alt={""} className="cast-shadow" />
          <Image src={picture} alt={""} sizes={PICTURE_SIZES} className="absolute inset-0 size-full" />
        </span>
      </span>
    </span>
  );
}

/**
 * One place on the studio shelf (specs/030-home-depth-motion FR-031 to FR-034, research R10): a
 * vase, the flower in it, and its price tag hanging from the shelf. A press tosses the flower
 * behind the shelf and the next one grows at once; the tossed picture stays only for its fall, so
 * quick presses always end with one flower and its own tag. A place with one product, or a page
 * without JavaScript, is a plain picture with its tag. Its text arrives as props, because the home
 * page's messages are not sent to the browser. CSS in globals.css under "Studio shelf".
 */
export function ShelfPlace({ place, vase, items, order }: ShelfPlaceProps) {
  const ref = useRef<HTMLLIElement>(null);
  const tagRef = useRef<HTMLAnchorElement>(null);
  const hydrated = useHydrated();
  const moves = useMotionWelcome();
  /** Counts the presses; the flower that stands here is `step` places on, round and round. */
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState<readonly number[]>([]);
  /** The tag's words change a moment after the press, while they are faded out. */
  const [tagStep, setTagStep] = useState(0);
  /** Whether the shelf waits, empty, to be reached; only if it wasn't on the screen at the start. */
  const [entrance, setEntrance] = useState<"none" | "waiting" | "entered">("none");
  const [loadOthers, setLoadOthers] = useState(false);

  const itemAt = (at: number) => items[at % items.length];
  const current = itemAt(step);
  const shown = itemAt(moves ? tagStep : step);
  const canSwap = hydrated && items.length > 1;

  useEffect(() => {
    if (tagStep === step) return;
    const timer = window.setTimeout(() => setTagStep(step), TAG_CHANGE_MS);
    return () => window.clearTimeout(timer);
  }, [step, tagStep]);

  // The flowers arrive when the shelf is reached, unless it is on the screen already.
  useEffect(() => {
    const element = ref.current;
    if (!element || !moves) return;
    let first = true;
    const watch = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (first) {
          first = false;
          if (entry.isIntersecting) watch.disconnect();
          else setEntrance("waiting");
        } else if (entry.intersectionRatio >= GROWS_AT) {
          watch.disconnect();
          setEntrance("entered");
        }
      },
      { threshold: [0, GROWS_AT] },
    );
    watch.observe(element);
    return () => watch.disconnect();
  }, [moves]);

  // The other flowers' pictures load when the shelf is near and the browser has nothing better to do.
  useEffect(() => {
    const element = ref.current;
    if (!element || items.length < 2) return;
    let cancel: (() => void) | undefined;
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.at(-1)?.isIntersecting) return;
        near.disconnect();
        cancel = whenIdle(() => setLoadOthers(true));
      },
      { rootMargin: "300px 0px" },
    );
    near.observe(element);
    return () => {
      near.disconnect();
      cancel?.();
    };
  }, [items.length]);

  function swap() {
    setLeaving((flowers) => (moves ? [...flowers, step] : []));
    setStep(step + 1);
    setLoadOthers(true);
    setEntrance((was) => (was === "waiting" ? "entered" : was));
    if (!moves) return;
    const turn = step % 2 === 0 ? 1 : -1;
    tagRef.current?.animate(
      [
        { transform: "rotate(0deg)" },
        { transform: `rotate(${turn * 5}deg)`, offset: 0.22, easing: EASE_PHOTO },
        { transform: "rotate(0deg)" },
      ],
      TAG_SWING_MS,
    );
  }

  const tagWords = (item: ShelfItem) => (
    <>
      <span aria-hidden="true" className="size-[7px] shrink-0 rounded-full bg-pomegranate" />
      <span className="shelf-tag-words min-w-0">
        <span className="block font-display leading-tight break-words">{item.name}</span>
        <span className="mt-px block text-[13px] leading-[1.3] lg:text-sm">{item.price}</span>
      </span>
    </>
  );

  return (
    <li ref={ref} data-slot="shelf-place" data-place={place} className="shelf-place">
      <div className="shelf-stand">
        {canSwap ? (
          <button
            type="button"
            data-slot="shelf-flower"
            aria-label={current.swapLabel}
            onClick={swap}
            className="shelf-button absolute inset-0 z-5 cursor-pointer touch-manipulation rounded-lg -outline-offset-2"
          />
        ) : null}
        <div aria-hidden="true" className="shelf-picture absolute inset-0">
          {[...leaving, step].map((at) => (
            <Flower
              key={at}
              flower={itemAt(at).flower}
              vase={vase}
              turn={at % 2 === 0 ? 1 : -1}
              leaving={at !== step}
              hidden={at === 0 && entrance === "waiting"}
              arrival={at > 0 ? "swap" : entrance === "entered" ? "first" : undefined}
              order={order}
              onGone={() => setLeaving((flowers) => flowers.filter((flower) => flower !== at))}
            />
          ))}
          <span className="shelf-foot" style={{ "--foot-width": vase ? vase.width * 1.2 : 190 } as CSSProperties} />
          {vase ? (
            <>
              {[vase.back, vase.front].map((side, index) => (
                <Image
                  key={side.src}
                  src={side}
                  alt={""}
                  sizes="(min-width: 1024px) 200px, 120px"
                  data-side={index === 0 ? "back" : "front"}
                  className="shelf-vase"
                  style={{ "--w": vase.width, "--h": vase.height } as CSSProperties}
                />
              ))}
            </>
          ) : null}
        </div>
      </div>
      <div className="shelf-tag-room">
        {/* Unseen, so the tag's room is always the tallest one's and nothing below it moves. */}
        {items.length > 1
          ? items.map((item) => (
              <span key={item.slug} aria-hidden="true" className="shelf-tag invisible">
                {tagWords(item)}
              </span>
            ))
          : null}
        <Link
          ref={tagRef}
          href={`/products/${current.slug}`}
          data-slot="shelf-tag"
          data-changing={(moves && tagStep !== step) || undefined}
          className="shelf-tag"
        >
          {tagWords(shown)}
          <PendingLinkIndicator className="inset-x-3" />
        </Link>
      </div>
      <span role="status" className="sr-only">
        {step > 0 ? current.nowLabel : ""}
      </span>
      {loadOthers ? (
        <span hidden>
          {items.slice(1).flatMap(({ slug, flower }) => [
            <Image key={slug} src={flower.picture} alt={""} sizes={PICTURE_SIZES} loading="eager" />,
            <Image key={`${slug}-shadow`} src={flower.shadow} alt={""} loading="eager" />,
          ])}
        </span>
      ) : null}
    </li>
  );
}
