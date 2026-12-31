"use client";

import { useEffect } from "react";
import { takesKey } from "@/lib/number-keys";

/**
 * Keeps letters out of every number, money and phone field while typing: one listener reads the
 * field's own `inputMode`, so a new field needs nothing. Phones show a number pad anyway. A paste
 * still goes in whole, and the server checks and explains it: dropping parts of it could change the
 * number without anyone noticing. Renders nothing.
 */
export function NumberFieldGuard() {
  useEffect(() => {
    function refuseLetters(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
      if (event.target instanceof HTMLInputElement && !takesKey(event.target.inputMode, event.key)) event.preventDefault();
    }
    window.addEventListener("keydown", refuseLetters, { capture: true });
    return () => window.removeEventListener("keydown", refuseLetters, { capture: true });
  }, []);
  return null;
}
