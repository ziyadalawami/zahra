import { XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { Unfold } from "@/components/ui/unfold";
import type { CheckoutFormError } from "@/lib/checkout/action-state";
import { MAX_ORDERS_PER_DAY, MAX_OPEN_ORDERS } from "@/lib/checkout/order-limits";
import { cn } from "@/lib/utils";

/** What a checkout field needs to render its value, error and description. */
export type FieldState = {
  id: string;
  errorId: string;
  /** Translated error text, or null. */
  error: string | null;
  defaultValue: string;
};

/**
 * Error text under a field, linked from the control with `aria-describedby` (FR-009). It opens softly.
 * Fields space their parts 6px apart, and that gap opens with it; `flush` is for a parent without one.
 */
export function FieldError({ id, error, flush = false }: { id: string; error: string | null; flush?: boolean }) {
  // Kept between renders: anything new counts as a change (`useUnfold`).
  const message = useMemo(
    () =>
      error ? (
        <p id={id} className={cn("flex items-center gap-[6px] text-[13px] text-destructive", !flush && "pt-[6px]")}>
          <XIcon aria-hidden="true" strokeWidth={1.25} className="size-4 shrink-0" />
          <span className="min-w-0 break-words">{error}</span>
        </p>
      ) : null,
    [id, error, flush],
  );
  return (
    <Unfold id={id} className={flush ? undefined : "-mt-[6px]"}>
      {message}
    </Unfold>
  );
}

/** Translates a form-level checkout error, with the numbers some messages need. */
export function useCheckoutFormErrorText(): (error: CheckoutFormError) => string {
  const t = useTranslations("checkout");
  return (error) => {
    switch (error) {
      case "cartChanged":
        return t("changed.title");
      case "pendingLimit":
        return t("errors.pendingLimit", { max: MAX_OPEN_ORDERS });
      case "dailyLimit":
        return t("errors.dailyLimit", { max: MAX_ORDERS_PER_DAY });
      default:
        return t(`errors.${error}`);
    }
  };
}
