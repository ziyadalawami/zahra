"use client";

import { ArrowRightIcon, LoaderCircleIcon } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Small pieces shared by the account forms (specs/009-user-profile contracts/ui-account.md
 * "General rules"): a submit button with a pending state, and the form-level error and success
 * messages, which take focus once per answer (`focusKey` is the action state's nonce).
 */

export function AccountSubmitButton({
  label,
  pendingLabel,
  variant = "default",
  name,
  value,
  ariaLabel,
  size = "default",
  full = false,
  icon,
  arrow = false,
  className,
}: {
  label: string;
  pendingLabel: string;
  variant?: "default" | "outline" | "destructive" | "ghost";
  name?: string;
  value?: string;
  ariaLabel?: string;
  size?: "default" | "sm";
  /** As wide as a phone's column (the order page); otherwise as wide as its words. */
  full?: boolean;
  /** Before the words; the spinner takes its place while the form is sent. */
  icon?: ReactNode;
  /** The boards' arrow after the words ("Send review"). */
  arrow?: boolean;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      size={size}
      variant={variant}
      name={name}
      value={value}
      aria-label={ariaLabel}
      disabled={pending}
      aria-busy={pending}
      className={cn("self-start whitespace-normal", full && "fit-button", className)}
    >
      {pending ? <LoaderCircleIcon strokeWidth={1.25} className="animate-spin" aria-hidden="true" /> : icon}
      {pending ? pendingLabel : label}
      {arrow && !pending ? (
        <ArrowRightIcon aria-hidden="true" strokeWidth={1.5} className="size-[18px] rtl:-scale-x-100" />
      ) : null}
    </Button>
  );
}

function useFocusOnChange<T extends HTMLElement>(focusKey: unknown) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (focusKey !== undefined) ref.current?.focus();
  }, [focusKey]);
  return ref;
}

/** A form-level error (`role="alert"`), focused when it appears (FR-025). */
export function AccountFormError({ focusKey, children }: { focusKey: unknown; children: ReactNode }) {
  const ref = useFocusOnChange<HTMLDivElement>(focusKey);
  return (
    <Alert ref={ref} tabIndex={-1} role="alert" variant="destructive">
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

/** A success or information message (`role="status"`), focused when it appears. */
export function AccountStatus({ focusKey, children }: { focusKey?: unknown; children: ReactNode }) {
  const ref = useFocusOnChange<HTMLDivElement>(focusKey);
  return (
    <Alert ref={ref} tabIndex={-1} role="status" variant="success">
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}
