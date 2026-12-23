"use client";

import { LoaderCircleIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AddToCartStatus } from "./add-to-cart-status";
import { QuantityStepper } from "./quantity-stepper";
import { useAddToCart } from "./use-add-to-cart";

type AddToCartFormProps = {
  productSlug: string;
  productName: string;
  /**
   * False when the product is out of stock (specs/011-product-inventory FR-007, contracts/ui-stock.md):
   * the button keeps its size but is disabled and says so, and there is no quantity control. The form stays, so the layout doesn't jump; the server refuses a post anyway.
   */
  available: boolean;
  className?: string;
};

/**
 * "Add to cart" (specs/006-shopping-cart US1, FR-001–FR-006, contracts/ui-cart.md
 * "AddToCartForm"), on the product page: a quantity control and the button. Product cards
 * have a small basket of their own (`CardAddForm`). A form bound to `addToCartAction`, so it works before hydration and without
 * JavaScript; then the answer is shown inline under the button. Once hydrated, the answer updates
 * the header count and shows a notice instead.
 */
export function AddToCartForm({ productSlug, productName, available, className }: AddToCartFormProps) {
  const t = useTranslations("cart");
  const tCatalog = useTranslations("catalog");
  const locale = useLocale();
  const { state, formAction, isPending, hydrated } = useAddToCart();

  const inputId = `quantity-${productSlug}`;

  return (
    <form
      action={formAction}
      data-slot="add-to-cart"
      className={cn("flex min-w-0 flex-1 flex-col gap-3", className)}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="productSlug" value={productSlug} />
      {/* On the narrowest phones the button drops under the quantity. */}
      <div className="flex flex-wrap items-center gap-[10px]">
        {available ? (
          <QuantityStepper
            defaultValue={1}
            productName={productName}
            inputId={inputId}
            submitOnChange={false}
          />
        ) : null}
        <Button
          type="submit"
          variant="default"
          size="default"
          disabled={isPending || !available}
          aria-disabled={!available || undefined}
          aria-busy={isPending || undefined}
          data-slot="add-to-cart-button"
          data-available={available}
          className="min-w-28 flex-1 px-3"
        >
          {isPending ? (
            <LoaderCircleIcon aria-hidden="true" strokeWidth={1.25} className="size-5 animate-spin" />
          ) : null}
          {!available ? tCatalog("soldOut") : isPending ? t("adding") : t("add")}
        </Button>
      </div>
      {!hydrated ? <AddToCartStatus state={state} productName={productName} /> : null}
    </form>
  );
}
