"use client";

import { useActionState, useEffect, useRef, useSyncExternalStore } from "react";
import { addToCartAction } from "@/app/[locale]/cart/actions";
import { INITIAL_CART_ACTION_STATE, type CartActionState } from "@/lib/cart/action-state";
import { useCart } from "./cart-provider";

const subscribeNothing = () => () => {};

/**
 * Adding to the cart, shared by the product page's form and the card's basket. Once hydrated, the
 * answer updates the header count and shows a notice; before that, or without JavaScript, the form
 * shows it with `AddToCartStatus`.
 */
export function useAddToCart() {
  const { setTotalQuantity, showNotice } = useCart();
  const [state, formAction, isPending] = useActionState<CartActionState, FormData>(
    addToCartAction,
    INITIAL_CART_ACTION_STATE,
  );
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const handledNonce = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!hydrated || state.status === "idle" || handledNonce.current === state.nonce) return;
    handledNonce.current = state.nonce;
    if (state.status === "success") {
      setTotalQuantity(state.totalQuantity);
      if (state.notice === "stockCapped" && state.productName) {
        showNotice({ kind: "stockCapped", productName: state.productName, available: state.available ?? 0 });
      } else if (state.notice && state.productName) {
        showNotice({ kind: state.notice === "addedCapped" ? "addedCapped" : "added", productName: state.productName });
      }
    } else {
      if (state.totalQuantity !== null) setTotalQuantity(state.totalQuantity);
      showNotice({ kind: "error", error: state.error });
    }
  }, [hydrated, state, setTotalQuantity, showNotice]);

  return { state, formAction, isPending, hydrated };
}
