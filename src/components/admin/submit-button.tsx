"use client";

import { LoaderCircleIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

type SubmitButtonProps = Omit<ComponentProps<typeof Button>, "type" | "children"> & {
  children: ReactNode;
  /** Shown while the form is being sent (FR-025). */
  pendingLabel: string;
  /** For a button outside its form, which can't see the form's own state. */
  pending?: boolean;
};

/** A form's submit button with a pending state (specs/008-admin-panel FR-025). */
export function SubmitButton({ children, pendingLabel, pending: pendingOutside, disabled, ...props }: SubmitButtonProps) {
  const status = useFormStatus();
  const pending = pendingOutside ?? status.pending;
  return (
    <Button type="submit" disabled={pending || disabled} aria-busy={pending || undefined} {...props}>
      {pending ? (
        <>
          <LoaderCircleIcon aria-hidden="true" strokeWidth={1.25} className="animate-spin" />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
