import type { ReactNode } from "react";

/** An email address in a sentence: heavier, left to right, and breaking rather than overflowing. */
export function SentTo({ children }: { children: ReactNode }) {
  return (
    <strong className="font-medium wrap-anywhere">
      <bdi dir="ltr">{children}</bdi>
    </strong>
  );
}
