"use client";

import { useEffect, useState } from "react";

type ShelfPauseProps = { pauseLabel: string; playLabel: string };

/**
 * "Pause movement" (specs/030-home-depth-motion FR-037, research R11): stops everything on the page
 * that moves by itself, through `data-still` on `<html>` (globals.css, "Walls"). What answers the
 * visitor still works. Not remembered. CSS hides it without JavaScript and with motion turned off,
 * when nothing moves by itself.
 */
export function ShelfPause({ pauseLabel, playLabel }: ShelfPauseProps) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-still", paused);
    return () => root.removeAttribute("data-still");
  }, [paused]);

  return (
    <button
      type="button"
      data-slot="shelf-pause"
      onClick={() => setPaused((was) => !was)}
      className="shelf-pause min-h-11 cursor-pointer py-[10px] text-inherit underline decoration-1 underline-offset-4 opacity-80 hover:opacity-100"
    >
      {paused ? playLabel : pauseLabel}
    </button>
  );
}
