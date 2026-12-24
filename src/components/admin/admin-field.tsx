import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AdminFieldProps = {
  /** The field's id. */
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  hintId?: string;
  error?: ReactNode;
  errorId?: string;
  className?: string;
  /** The input, select or text area, with this id and `aria-describedby` for the hint and error. */
  children: ReactNode;
};

/** A labelled field on the staff pages (specs/029-admin-pages, boards `.fld`): label, field, hint, error. */
export function AdminField({ id, label, hint, hintId, error, errorId, className, children }: AdminFieldProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-[6px]", className)}>
      <label htmlFor={id} className="w-fit text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={hintId} className="text-[13px] leading-[1.45] text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-[13px] font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
