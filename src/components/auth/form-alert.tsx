"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Alert } from "@/components/ui/alert";

type FormAlertProps = {
  /** Changes on every failed submission, so focus moves here each time. */
  focusKey: unknown;
  message: string;
  /**
   * Announce `message` to screen readers only, while `children` show a visual version (a
   * ticking countdown would otherwise be re-announced every second).
   */
  messageForScreenReadersOnly?: boolean;
  /** Next-step links or buttons (FR-027: say what the user can do next). */
  children?: ReactNode;
  className?: string;
  /** For a message that comes with the page: it stands there from the start (`Alert`). */
  still?: boolean;
};

/** Form-level error at the top of a form (contracts/ui-auth.md "Form errors"). */
export function FormAlert({
  focusKey,
  message,
  messageForScreenReadersOnly = false,
  children,
  className,
  still,
}: FormAlertProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, [focusKey]);

  return (
    <Alert ref={ref} still={still} role="alert" tabIndex={-1} variant="destructive" className={className}>
      <p className={messageForScreenReadersOnly ? "sr-only" : "font-medium"}>{message}</p>
      {children ? <div className="flex flex-col gap-2 text-sm text-foreground">{children}</div> : null}
    </Alert>
  );
}
