"use client";

import { useEffect, type RefObject } from "react";
import { nextRowMotion, SOFTNESS, STILL, wrap, type RowMotion } from "./moments-flow";

/** Slower than this it has stopped, in px/s: nobody can see it move. */
const STOPPED = 3;
/** What sticks out of a photo's or a canvas's box: shadows, labels. */
const OVERHANG = 48;
/** The flowers behind pass more slowly than the photos. */
const FAR_SHARE = 0.86;
/** The flowers in front trail behind the photos by this many seconds of movement. */
const NEAR_LAG = 0.022;
/** A press that moves less than this, in px, isn't a drag. */
const DRAG_FROM = 5;
/** A pointer that rested this long before it let go throws nothing, in ms. */
const THROW_WITHIN = 80;
/** How far an arrow key moves the row, as a share of its visible width. */
const KEY_SHARE = 0.3;
/** Seconds in which steps of a wheel or key become one movement. */
const PUSH_TIME = 0.12;

type Piece = { element: HTMLElement; start: number; end: number; isRound: boolean };

/**
 * Stands a piece one row further on, or back in its place. A photo takes a margin: a transform would
 * shut its label in with it, behind the flowers in front.
 */
function stand(piece: Piece, isRound: boolean, length: number, isRtl: boolean) {
  piece.isRound = isRound;
  const { style } = piece.element;
  if (piece.element instanceof HTMLCanvasElement) style.translate = isRound ? `${isRtl ? -length : length}px 0` : "";
  else style.marginInlineStart = isRound ? `${length}px` : "";
}

type EndlessRow = {
  /** Motion is welcome. Without it the row scrolls sideways like any other. */
  active: boolean;
  /** The row also moves with the page: on desktop. On a phone the thumb that scrolls also swipes. */
  followsPage: boolean;
  isRtl: boolean;
};

/**
 * Moves "Made for your moments" without an end: by hand (dragged, swiped, sideways on a touchpad, or
 * with the arrow keys) and, on desktop, while the page scrolls: one way going down, the other going
 * up. However it was moved, it glides on. The page's scroll is only read, never set. Each photo and
 * each canvas of flowers that has left on one side stands one row further on, so it comes back on
 * the other and nothing is there twice. A frame is asked for only while the row moves near the screen.
 */
export function useEndlessRow(ref: RefObject<HTMLElement | null>, { active, followsPage, isRtl }: EndlessRow) {
  useEffect(() => {
    const row = ref.current;
    const track = row?.querySelector<HTMLElement>(".moments-track");
    const far = track?.querySelector<HTMLElement>(".moments-far");
    const near = track?.querySelector<HTMLElement>(".moments-near");
    if (!row || !track || !far || !near || !active) return;

    const flow = isRtl ? 1 : -1;
    let length = 0;
    let photos: Piece[] = [];
    let farTiles: Piece[] = [];
    let nearTiles: Piece[] = [];
    /** How far the photos, and the flowers behind, have come: 0 to `length`. */
    // Swiped before this started, it goes on from there.
    let at = Math.abs(row.scrollLeft);
    let farAt = at * FAR_SHARE;
    row.dataset.endless = "";
    row.scrollLeft = 0;
    let motion: RowMotion = STILL;
    let frame = 0;
    let lastTime = 0;
    let lastScroll = 0;
    let isNear = false;
    /** The pointer that holds the row, and where it was last. */
    let held: { id: number; from: number; fromY: number; x: number; time: number; drags: boolean } | undefined;
    /** What the hand has moved since the last frame, and what a wheel or key still has to, in px. */
    let dragged = 0;
    let pushed = 0;

    const measure = (elements: Iterable<HTMLElement>): Piece[] =>
      Array.from(elements, (element) => {
        const start = isRtl ? length - element.offsetLeft - element.offsetWidth : element.offsetLeft;
        return { element, start, end: start + element.offsetWidth, isRound: false };
      });
    /** Stands every piece that has left at the row's start one row further on. */
    const goRound = (pieces: Piece[], offset: number) => {
      for (const piece of pieces) {
        const isRound = piece.end + OVERHANG < offset;
        if (isRound !== piece.isRound) stand(piece, isRound, length, isRtl);
      }
    };
    const place = () => {
      const lag = -motion.row * NEAR_LAG;
      track.style.transform = `translate3d(${flow * at}px, 0, 0)`;
      far.style.transform = `translate3d(${flow * (farAt - at)}px, 0, 0)`;
      near.style.transform = `translate3d(${flow * lag}px, 0, 0)`;
      goRound(photos, at);
      goRound(nearTiles, at);
      goRound(farTiles, farAt);
    };
    const measureAll = () => {
      const before = length;
      length = track.offsetWidth;
      if (before > 0) {
        at *= length / before;
        farAt *= length / before;
      }
      // Everything back in its first place, so it is measured there.
      for (const piece of [...photos, ...farTiles, ...nearTiles]) stand(piece, false, length, isRtl);
      photos = measure(track.querySelectorAll<HTMLElement>("li"));
      farTiles = measure(far.querySelectorAll<HTMLElement>("canvas"));
      nearTiles = measure(near.querySelectorAll<HTMLElement>("canvas"));
      place();
    };

    const step = (now: number) => {
      const seconds = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      const scroll = window.scrollY;
      const push = pushed * (1 - Math.exp(-seconds / PUSH_TIME));
      pushed = Math.abs(pushed) < 0.5 ? 0 : pushed - push;
      if (!held?.drags) motion = nextRowMotion(motion, followsPage ? scroll - lastScroll : 0, seconds);
      lastTime = now;
      lastScroll = scroll;
      const moved = (held?.drags ? 0 : motion.row * seconds) + dragged + push;
      dragged = 0;
      at = wrap(at + moved, length);
      farAt = wrap(farAt + moved * FAR_SHARE, length);
      if (!held?.drags && pushed === 0 && Math.abs(motion.row) < STOPPED && Math.abs(motion.page) < STOPPED) {
        motion = STILL;
        frame = 0;
        delete row.dataset.moving;
      } else {
        frame = requestAnimationFrame(step);
      }
      place();
    };
    const wake = () => {
      if (frame !== 0 || !isNear) return;
      lastTime = performance.now();
      row.dataset.moving = "";
      frame = requestAnimationFrame(step);
    };

    const onScroll = () => {
      if (followsPage) wake();
    };
    const take = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      held = { id: event.pointerId, from: event.clientX, fromY: event.clientY, x: event.clientX, time: event.timeStamp, drags: false };
      // A hand on the row catches it.
      motion = STILL;
      pushed = 0;
    };
    const letGo = (event: PointerEvent) => {
      if (event.pointerId !== held?.id) return;
      if (held.drags) {
        const fastest = SOFTNESS.top * 2;
        const isThrown = event.type !== "pointercancel" && event.timeStamp - held.time < THROW_WITHIN;
        const speed = isThrown ? Math.min(fastest, Math.max(-fastest, motion.row)) : 0;
        motion = { page: 0, aim: speed, row: speed };
      }
      held = undefined;
      delete row.dataset.dragging;
    };
    const drag = (event: PointerEvent) => {
      if (event.pointerId !== held?.id) return;
      // A mouse let go outside the row, before it dragged.
      if (event.buttons === 0) return letGo(event);
      if (!held.drags) {
        const across = Math.abs(event.clientX - held.from);
        // A finger that goes more up or down than across scrolls the page.
        if (across < DRAG_FROM || across < Math.abs(event.clientY - held.fromY)) return;
        held.drags = true;
        row.dataset.dragging = "";
        row.setPointerCapture(event.pointerId);
        lastScroll = window.scrollY;
        wake();
      }
      const moved = flow * (event.clientX - held.x);
      const seconds = Math.max(0.001, (event.timeStamp - held.time) / 1000);
      const speed = motion.row + (moved / seconds - motion.row) * (1 - Math.exp(-seconds / 0.04));
      motion = { page: 0, aim: speed, row: speed };
      dragged += moved;
      held.x = event.clientX;
      held.time = event.timeStamp;
    };
    // Listens without holding the page's scroll back: a sideways movement scrolls nothing else.
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      pushed -= flow * event.deltaX * (event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 20 : 1);
      wake();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.target !== row || event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      pushed -= flow * (event.key === "ArrowRight" ? 1 : -1) * row.clientWidth * KEY_SHARE;
      wake();
    };
    /** The browser's own dragging of a picture. */
    const refuse = (event: Event) => event.preventDefault();

    const watch = new IntersectionObserver(
      (entries) => {
        isNear = entries.at(-1)?.isIntersecting ?? false;
        lastScroll = window.scrollY;
        if (isNear) {
          // They come in sideways, too fast to be fetched on the way.
          for (const photo of track.querySelectorAll("img")) photo.loading = "eager";
          return;
        }
        cancelAnimationFrame(frame);
        frame = 0;
        delete row.dataset.moving;
        motion = STILL;
        pushed = 0;
      },
      { rootMargin: "15% 0px" },
    );
    const sizes = new ResizeObserver(measureAll);
    const drawings = new MutationObserver(measureAll);
    sizes.observe(track);
    for (const garden of track.querySelectorAll(".drawn-garden")) drawings.observe(garden, { childList: true });
    watch.observe(row);
    window.addEventListener("scroll", onScroll, { passive: true });
    row.addEventListener("pointerdown", take);
    row.addEventListener("pointermove", drag);
    row.addEventListener("pointerup", letGo);
    row.addEventListener("pointercancel", letGo);
    row.addEventListener("wheel", onWheel, { passive: true });
    row.addEventListener("keydown", onKey);
    row.addEventListener("dragstart", refuse);
    measureAll();
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      sizes.disconnect();
      drawings.disconnect();
      window.removeEventListener("scroll", onScroll);
      row.removeEventListener("pointerdown", take);
      row.removeEventListener("pointermove", drag);
      row.removeEventListener("pointerup", letGo);
      row.removeEventListener("pointercancel", letGo);
      row.removeEventListener("wheel", onWheel);
      row.removeEventListener("keydown", onKey);
      row.removeEventListener("dragstart", refuse);
      delete row.dataset.endless;
      delete row.dataset.moving;
      delete row.dataset.dragging;
      for (const element of [track, far, near]) element.style.transform = "";
      for (const piece of [...photos, ...farTiles, ...nearTiles]) stand(piece, false, length, isRtl);
    };
  }, [ref, active, followsPage, isRtl]);
}
