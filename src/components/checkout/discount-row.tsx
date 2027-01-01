"use client";

import type { ReactNode } from "react";
import { useUnfold } from "@/components/ui/unfold";

/**
 * The coupon's row of `DeliveryCharges`, which opens and folds away with the coupon. The row itself
 * is the fold, because a `dl` allows only one `div` around its `dt` and `dd`.
 */
export function DiscountRow({ children }: { children: { label: ReactNode; amount: ReactNode } | null }) {
  const { shown, shut, rest } = useUnfold("charges-discount", children);
  if (shown === null) return null;
  return (
    <div
      data-slot="charges-discount-row"
      className="fold [--fold-columns:minmax(0,1fr)_auto] gap-x-3 text-success"
      data-rest={rest ? "" : undefined}
      data-shut={shut ? "" : undefined}
      inert={shut}
    >
      <dt className="break-words">
        <span className="block py-2">{shown.label}</span>
      </dt>
      <dd data-slot="charges-discount" className="tabular-nums">
        <span className="block py-2">{shown.amount}</span>
      </dd>
    </div>
  );
}
