"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/utils";

/*
 * Parts that open and close softly (globals.css, "Folds"): the space grows, so what follows glides
 * instead of jumping, and the content fades in. Two kinds:
 * - `Fold` keeps its content in the page and only hides it, such as fields that are still sent.
 * - `Unfold` takes content that comes and goes, and holds the old content while it folds away.
 */

type FoldProps = {
  open: boolean;
  /** Without JavaScript nothing could open it, so it stays open (fields a visitor may need). */
  openWithoutScript?: boolean;
  /** For a larger part: 250 ms instead of 220. */
  long?: boolean;
  children: ReactNode;
};

export function Fold({ open, openWithoutScript = false, long = false, children }: FoldProps) {
  return (
    <div
      className="fold"
      data-rest=""
      data-shut={open ? undefined : ""}
      data-noscript-open={openWithoutScript ? "" : undefined}
      data-long={long ? "" : undefined}
    >
      <div>{children}</div>
    </div>
  );
}

type Memory = { shown: Map<string, unknown>; started: boolean };
/** Written only in effects, so never on the server. */
const acrossPages = new Map<string, Memory>();
const UnfoldMemory = createContext<RefObject<Memory | null> | null>(null);

/**
 * Remembers what was showing for the folds inside it. It stands outside a form that is made anew
 * after every answer (`key`), so a message that stays doesn't open again and one that is gone folds
 * away. With `across`, it also remembers through a redirect to the same page, which makes the page
 * anew: the new scope is drawn while the old one is still there, so it reads the old one's memory.
 */
export function UnfoldScope({ across, children }: { across?: string; children: ReactNode }) {
  const [kept] = useState(() => (across ? (acrossPages.get(across) ?? null) : null));
  const memory = useRef<Memory | null>(kept);
  useEffect(() => {
    // After the folds' own effects: from here on, what appears is new.
    const now = { shown: memory.current?.shown ?? new Map<string, unknown>(), started: true };
    memory.current = now;
    if (!across) return;
    acrossPages.set(across, now);
    return () => void acrossPages.delete(across);
  }, [across]);
  return <UnfoldMemory value={memory}>{children}</UnfoldMemory>;
}

/** How long a closing fold keeps its content; its CSS takes 200 ms. */
const LEAVE_MS = 220;

/**
 * `content` is null while there is nothing to show; pass it on as it came in the props, because
 * content made anew on every render would count as a change each time. `id` names the fold inside
 * its `UnfoldScope`.
 */
export function useUnfold<T>(id: string, content: T | null) {
  const memory = useContext(UnfoldMemory);
  const here = content !== null;
  const [before] = useState(() => {
    const kept = memory?.current;
    return { started: kept?.started ?? false, content: (kept?.shown.get(id) ?? null) as T | null };
  });
  const [last, setLast] = useState<T | null>(here ? content : before.content);
  // What the page came with, or what was already there, doesn't open again.
  const [rest, setRest] = useState(here && (!before.started || before.content !== null));
  if (here && last !== content) setLast(() => content);

  const leaving = !here && last !== null;
  useEffect(() => {
    if (!memory) return;
    memory.current ??= { shown: new Map(), started: false };
    if (here) memory.current.shown.set(id, content);
    else memory.current.shown.delete(id);
  }, [memory, id, here, content]);
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => {
      setLast(null);
      setRest(false);
    }, LEAVE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  return { shown: here ? content : last, shut: !here, rest };
}

export function Unfold({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  const { shown, shut, rest } = useUnfold(id, children);
  if (shown === null) return null;
  return (
    <div className={cn("fold", className)} data-rest={rest ? "" : undefined} data-shut={shut ? "" : undefined}>
      <div inert={shut}>{shown}</div>
    </div>
  );
}
