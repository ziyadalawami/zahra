"use client";

import { LoaderCircleIcon, ShoppingBasketIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { SMALL_TAG_CLASSES } from "@/components/catalog/kraft-tag";
import { cn } from "@/lib/utils";
import { AddToCartStatus } from "./add-to-cart-status";
import { useAddToCart } from "./use-add-to-cart";

type CardAddFormProps = {
  productSlug: string;
  productName: string;
  /** The card's price again, unseen: it holds the basket at the end of the tag, however long the price is. */
  price: ReactNode;
};

/** The basket with a small plus, so it doesn't read as the header's "open the cart". */
function BasketPlus() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-[22px] overflow-visible">
      <ShoppingBasketIcon x={-1} y={4.6} width={20} height={20} strokeWidth={1.5} />
      <path d="M20.5 1v6.4M17.3 4.2h6.4" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" />
    </svg>
  );
}

/**
 * The product card's basket (owner's choice D2, 2026-12-23): the tear-off end of the kraft price tag.
 * It adds one. The tag is inside the card's link and leaves room for it (`KraftTag` `stub`); a button
 * can't sit in a link, so this form lies over the photo instead and lets presses beside the button
 * through to the link. The paper is 36 px high and the button 44 px, so it is easy to tap.
 */
export function CardAddForm({ productSlug, productName, price }: CardAddFormProps) {
  const t = useTranslations("cart");
  const locale = useLocale();
  const { state, formAction, isPending, hydrated } = useAddToCart();

  return (
    <form action={formAction} data-slot="card-add" className="contents">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="productSlug" value={productSlug} />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-[4/5] items-end ps-2 pb-1 lg:ps-3 lg:pb-2">
        <span aria-hidden="true" className={cn("invisible shrink-0", SMALL_TAG_CLASSES)}>
          {price}
        </span>
        <button
          type="submit"
          aria-label={t("addNamed", { name: productName })}
          aria-busy={isPending || undefined}
          disabled={isPending}
          data-slot="card-add-button"
          className="group/add press-icon pointer-events-auto grid size-11 shrink-0 items-center text-pomegranate outline-none disabled:cursor-wait"
        >
          <span className="grid h-9 place-items-center rounded-e-[6px] transition-colors duration-150 group-hover/add:bg-pomegranate group-hover/add:text-paper group-focus-visible/add:ring-2 group-focus-visible/add:ring-ring group-active/add:bg-pomegranate group-active/add:text-paper">
            {isPending ? (
              <LoaderCircleIcon aria-hidden="true" strokeWidth={1.25} className="size-5 animate-spin" />
            ) : (
              <BasketPlus />
            )}
          </span>
        </button>
      </div>
      {!hydrated ? <AddToCartStatus state={state} productName={productName} /> : null}
    </form>
  );
}
