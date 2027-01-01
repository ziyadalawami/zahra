"use client";

import { LoaderCircleIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { useHydrated } from "@/components/admin/use-hydrated";
import { fitCartLineAction, removeCartItemAction, setCartQuantityAction } from "@/app/[locale]/cart/actions";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { INITIAL_CART_ACTION_STATE, type CartActionState } from "@/lib/cart/action-state";
import type { LineAvailability } from "@/lib/cart/localize-cart";
import { cn } from "@/lib/utils";
import { useCart } from "./cart-provider";
import { QuantityStepper } from "./quantity-stepper";

type CartLineShellProps = {
  slug: string;
  name: string;
  /** The category's name in the page's language (specs/027-cart-and-checkout R5). */
  category: string;
  quantity: number;
  /** The photo, rendered on the server. */
  photo: ReactNode;
  /** `Price` elements, rendered on the server (constitution Principle VIII). */
  unitPrice: ReactNode;
  lineTotal: ReactNode;
  /** Short or out of stock (specs/011-product-inventory FR-011, contracts/ui-stock.md "Cart line"). */
  availability: LineAvailability;
};

/** Applies an action's answer once: header count, and a toast when there is something to say. */
function useHandleAnswer(
  state: CartActionState,
  hydrated: boolean,
  toastErrors: boolean,
  afterSuccess?: () => void,
) {
  const { setTotalQuantity, showNotice } = useCart();
  const handled = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!hydrated || state.status === "idle" || handled.current === state.nonce) return;
    handled.current = state.nonce;
    if (state.status === "success") {
      setTotalQuantity(state.totalQuantity);
      if (state.notice === "removed" && state.productName) {
        showNotice({ kind: "removed", productName: state.productName });
      }
      afterSuccess?.();
    } else {
      if (state.totalQuantity !== null) setTotalQuantity(state.totalQuantity);
      if (toastErrors) showNotice({ kind: "error", error: state.error });
    }
  }, [hydrated, state, toastErrors, afterSuccess, setTotalQuantity, showNotice]);
}

/**
 * One cart line's interactive part (specs/006-shopping-cart US2, contracts/ui-cart.md
 * "CartLine"): the quantity form and the remove form, each bound to its Server Action so it works
 * without JavaScript. After a change the page refreshes on the server, so prices and totals always
 * come from the server. While a form is pending the line is busy and dimmed.
 */
export function CartLineShell({ slug, name, category, quantity, photo, unitPrice, lineTotal, availability }: CartLineShellProps) {
  const t = useTranslations("cart");
  const locale = useLocale();
  const hydrated = useHydrated();
  const router = useRouter();
  const [setState, setFormAction, setPending] = useActionState<CartActionState, FormData>(
    setCartQuantityAction,
    INITIAL_CART_ACTION_STATE,
  );
  const [removeState, removeFormAction, removePending] = useActionState<CartActionState, FormData>(
    removeCartItemAction,
    INITIAL_CART_ACTION_STATE,
  );
  const [fitState, fitFormAction, fitPending] = useActionState<CartActionState, FormData>(
    fitCartLineAction,
    INITIAL_CART_ACTION_STATE,
  );
  // Quantity errors show in the line; a failed removal also shows a toast.
  useHandleAnswer(setState, hydrated, false);
  useHandleAnswer(fitState, hydrated, false);
  // The remove action does not refresh the page itself, so this line can show its notice first.
  useHandleAnswer(removeState, hydrated, true, router.refresh);

  const pending = setPending || removePending || fitPending;
  const error =
    setState.status === "error"
      ? setState.error
      : fitState.status === "error"
        ? fitState.error
        : removeState.status === "error"
          ? removeState.error
          : null;
  // A quantity the stock lowered, shown in the line with or without JavaScript (FR-010).
  const cappedTo =
    setState.status === "success" && setState.notice === "stockCapped" ? (setState.available ?? null) : null;
  const errorId = `cart-line-error-${slug}`;
  const stockId = `cart-line-stock-${slug}`;
  const inputId = `cart-quantity-${slug}`;
  const outOfStock = availability.kind === "outOfStock";
  const describedBy = [availability.kind === "ok" ? null : stockId, error ? errorId : null].filter(Boolean).join(" ");

  const hiddenFields = (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="productSlug" value={slug} />
    </>
  );

  return (
    <li
      data-slot="cart-line"
      data-product-slug={slug}
      data-availability={availability.kind}
      aria-busy={pending || undefined}
      className={cn(
        // Phones: the stepper and the total side by side, "Remove" under them. From `lg`: "Remove"
        // at the end of the stepper's row, and the total in a column of its own, wide enough
        // for any usual total, so "Remove" stands in one line down the cart. The last row takes
        // what the photo is taller by, so the words stay together at the top.
        "grid grid-cols-[88px_minmax(0,1fr)_auto] grid-rows-[auto_auto_auto_auto_1fr] gap-x-[14px] border-b border-border py-5 transition-opacity duration-150 lg:grid-cols-[112px_minmax(0,1fr)_minmax(104px,auto)] lg:gap-x-6",
        pending && "opacity-60",
      )}
    >
      {/* A sold-out line dims only its photo: dimming the text would break WCAG AA contrast. */}
      <div
        className={cn(
          "col-start-1 row-span-5 row-start-1 self-start transition-opacity duration-150",
          outOfStock && !pending && "opacity-70",
        )}
      >
        {photo}
      </div>
      <div className="col-span-2 col-start-2 row-start-1 flex min-w-0 flex-col items-start gap-1 lg:col-span-1">
        <h2 className="max-w-full text-xl leading-snug break-words text-foreground">
          <Link
            href={`/products/${slug}`}
            data-slot="cart-line-name"
            className="relative rounded-sm underline-offset-4 after:absolute after:-inset-x-1 after:-inset-y-2 after:content-[''] hover:underline"
          >
            {name}
            <PendingLinkIndicator under />
          </Link>
        </h2>
        <p data-slot="cart-line-meta" className="text-[13px] leading-normal text-muted-foreground">
          {t.rich("line.meta", {
            category,
            price: () => (
              <span data-slot="cart-unit-price" className="tabular-nums">
                {unitPrice}
              </span>
            ),
          })}
        </p>
      </div>
      {outOfStock ? null : (
        <form
          action={setFormAction}
          data-slot="cart-quantity-form"
          aria-describedby={describedBy || undefined}
          className="col-start-2 row-start-2 mt-[10px] justify-self-start"
        >
          {hiddenFields}
          <QuantityStepper
            // Remount after each answer so the field shows the saved quantity again.
            key={`${quantity}-${setState.nonce ?? ""}`}
            defaultValue={quantity}
            productName={name}
            inputId={inputId}
            submitOnChange
            disabled={pending}
            invalid={setState.status === "error" && setState.error === "invalidQuantity"}
          />
        </form>
      )}
      <p className="col-start-3 row-start-2 mt-[10px] self-center text-[17px] font-medium text-foreground tabular-nums lg:row-start-1 lg:mt-0 lg:self-start lg:justify-self-end">
        <span className="sr-only">{t("line.lineTotal")} </span>
        <span data-slot="cart-line-total">{lineTotal}</span>
      </p>
      <form
        action={removeFormAction}
        className="col-start-2 row-start-3 justify-self-start lg:row-start-2 lg:mt-[10px] lg:justify-self-end"
      >
        {hiddenFields}
        <button
          type="submit"
          disabled={pending}
          aria-label={t("line.remove", { name })}
          data-slot="cart-remove"
          className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground underline decoration-ink/35 underline-offset-[5px] transition-colors duration-200 hover:text-primary hover:decoration-current disabled:pointer-events-none"
        >
          {removePending ? (
            <LoaderCircleIcon aria-hidden="true" strokeWidth={1.25} className="size-4 animate-spin" />
          ) : null}
          {t("line.removeShort")}
        </button>
      </form>
      <div className="col-span-2 col-start-2 row-start-4 flex flex-col gap-2 *:first:mt-2 lg:col-span-1">
        {availability.kind === "ok" ? null : (
          <Alert variant="warning" data-slot="cart-line-notice">
            <AlertDescription id={stockId} data-slot="cart-line-stock">
              {availability.kind === "short"
                ? t("line.onlyAvailable", { available: availability.available })
                : t("line.outOfStock")}
            </AlertDescription>
            {availability.kind === "short" ? (
              <form action={fitFormAction} data-slot="cart-fit-form" className="mt-1">
                {hiddenFields}
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  disabled={pending}
                  aria-describedby={stockId}
                  data-slot="cart-fit-to-stock"
                >
                  {fitPending ? <LoaderCircleIcon aria-hidden="true" strokeWidth={1.25} className="animate-spin" /> : null}
                  {t("line.fitToStock", { available: availability.available })}
                </Button>
              </form>
            ) : null}
          </Alert>
        )}
        {cappedTo !== null ? (
          <p role="status" data-slot="cart-line-capped" className="text-sm text-muted-foreground">
            {t("notices.stockCapped", { available: cappedTo })}
          </p>
        ) : null}
        {error ? (
          <p id={errorId} role="alert" data-slot="cart-line-error" className="text-sm text-destructive">
            {t(`errors.${error}`)}
          </p>
        ) : null}
      </div>
    </li>
  );
}
