"use client";

import { HeartIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef } from "react";
import { toggleWishlistAction } from "@/app/[locale]/wishlist/actions";
import { useHydrated } from "@/components/admin/use-hydrated";
import { useCart } from "@/components/cart/cart-provider";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { INITIAL_WISHLIST_ACTION_STATE, type WishlistActionState } from "@/lib/wishlist/action-state";
import { cn } from "@/lib/utils";
import { useHideRow } from "./wishlist-item-row";
import { useWishlist } from "./wishlist-provider";

type WishlistHeartFormProps = {
  productSlug: string;
  productName: string;
  /** `card`: a round icon button over the photo. `page`: a framed square one in the buying row. */
  variant: "card" | "page";
  /** On My wishlist (028 R8): it starts filled, and a press removes the product and its card. */
  onWishlist?: boolean;
};

/**
 * The heart (specs/016-wishlist US1, FR-001–FR-007, research R3/R4, contracts/ui-wishlist.md).
 * A form passed straight to `useActionState`, so it works before hydration and without
 * JavaScript. It posts an explicit intent (`save` or `remove`), so a double press or a stale tab
 * can never flip the state the wrong way.
 *
 * After hydration the shown state comes from `WishlistProvider`, so every heart for a product
 * agrees. A press changes it at once (the owner's choice, 2026-11-25, recorded in research R3);
 * the heart stays disabled until the server answers, and a failure puts it back and shows the
 * error notice (FR-004). Before hydration, or without JavaScript, the server-rendered heart is an outline (the
 * static page doesn't know the visitor) and shows the result after a post (FR-006). Guests post
 * like anyone else; the action sends them to log in (FR-007).
 *
 * On My wishlist every product is saved, so the heart is filled from the start. A press hides its
 * card at once, like "Remove"; a failure brings the card back, and the page is read again after
 * either answer.
 */
export function WishlistHeartForm({ productSlug, productName, variant, onWishlist = false }: WishlistHeartFormProps) {
  const t = useTranslations("wishlist");
  const locale = useLocale();
  const pathname = usePathname();
  const { isSaved, markSaved, markRemoved } = useWishlist();
  const { showNotice } = useCart();
  const router = useRouter();
  const hideRow = useHideRow();
  const [state, formAction, isPending] = useActionState<WishlistActionState, FormData>(
    toggleWishlistAction,
    INITIAL_WISHLIST_ACTION_STATE,
  );
  const hydrated = useHydrated();
  const handledNonce = useRef<string | undefined>(undefined);
  /** The state before the press being sent, to put back if it fails. */
  const savedBeforePress = useRef<boolean | undefined>(undefined);
  const returnToRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!hydrated || state.status === "idle" || handledNonce.current === state.nonce) return;
    handledNonce.current = state.nonce;
    const before = savedBeforePress.current;
    savedBeforePress.current = undefined;
    if (state.status !== "success" && before !== undefined) {
      if (before) markSaved(productSlug);
      else markRemoved(productSlug);
    }
    if (state.status === "success") {
      if (state.saved) markSaved(productSlug);
      else markRemoved(productSlug);
      const name = state.productName ?? productName;
      showNotice({ kind: state.saved ? "wishlistSaved" : "wishlistRemoved", productName: name });
    } else if (state.error === "wishlistFull") {
      showNotice({ kind: "wishlistFull" });
    } else {
      showNotice({ kind: "wishlistError", error: state.error });
    }
    if (onWishlist) {
      if (state.status === "error") hideRow(false);
      router.refresh();
    }
  }, [hydrated, state, productSlug, productName, onWishlist, markSaved, markRemoved, showNotice, hideRow, router]);

  const answered = state.status === "success" ? state.saved : onWishlist;
  const saved = hydrated && !onWishlist ? isSaved(productSlug) : answered;
  const label = t(saved ? "heart.remove" : "heart.save", { name: productName });

  // Two hearts on top of each other: the line, and the colour inside it. Saving, the colour rises
  // from the foot of the heart like water into a glass; removing, it drains quickly (globals.css,
  // "Wishlist heart"). The colour follows the form's data-saved, so it also works without JavaScript.
  const icon = (
    <span
      aria-hidden="true"
      className={cn(
        "relative size-5 shrink-0 transition-colors duration-150",
        saved ? "text-primary" : "text-ink",
      )}
    >
      <HeartIcon strokeWidth={1.25} className="size-5 fill-transparent" />
      <HeartIcon strokeWidth={1.25} className="wishlist-heart-fill absolute inset-0 size-5 fill-current" />
    </span>
  );

  return (
    <form
      action={formAction}
      data-slot="wishlist-heart"
      data-variant={variant}
      data-saved={saved}
      onSubmit={() => {
        // Show the result at once (the hidden intent was already rendered from the old state,
        // and React reads the form before this update renders).
        if (hydrated) {
          savedBeforePress.current = saved;
          if (saved) markRemoved(productSlug);
          else markSaved(productSlug);
          if (onWishlist) hideRow(true);
        }
        // The static render can't know the query (filters, sort, page): add it as the form is
        // sent, so a guest comes back to exactly this view after logging in (research R5).
        if (returnToRef.current) returnToRef.current.value = `${pathname}${window.location.search}`;
      }}
      className="contents"
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="productSlug" value={productSlug} />
      <input type="hidden" name="intent" value={saved ? "remove" : "save"} />
      <input ref={returnToRef} type="hidden" name="returnTo" defaultValue={pathname} />
      {variant === "card" ? (
        // The form is `display: contents`, so this sits over the card's photo (the article is
        // `relative`) while the status line below joins the card's own column (research R4).
        <div className="absolute end-2 top-2 z-10">
          <button
            type="submit"
            aria-label={label}
            aria-pressed={saved}
            aria-busy={isPending || undefined}
            disabled={isPending}
            data-slot="wishlist-heart-button"
            // An icon button on paper at 92% (024 contracts/pieces.md "Product card", kit .pc .heart).
            className={cn(
              "press-icon inline-grid size-11 place-items-center rounded-[50%] bg-paper/[.92]",
              "transition-colors duration-150 hover:bg-paper focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              "disabled:cursor-wait",
            )}
          >
            {icon}
          </button>
        </div>
      ) : (
        // The boards' framed 52 px heart at the end of the buying row (026 research R14).
        <button
          type="submit"
          aria-label={label}
          aria-pressed={saved}
          aria-busy={isPending || undefined}
          disabled={isPending}
          data-slot="wishlist-heart-button"
          className="press-icon grid size-[52px] shrink-0 place-items-center rounded-md border border-pomegranate/[.22] transition-colors duration-150 hover:border-ink disabled:cursor-wait"
        >
          {icon}
        </button>
      )}
      {!hydrated && state.status !== "idle" ? (
        <div className={cn("fold order-last", variant === "page" && "basis-full")}>
          <p
            role="status"
            data-slot="wishlist-heart-status"
            className={cn("text-sm leading-6", state.status === "error" ? "text-destructive" : "text-muted-foreground")}
          >
            {state.status === "error"
              ? t(`errors.${state.error}`)
              : t(state.saved ? "status.saved" : "status.removed", { name: state.productName ?? productName })}{" "}
            {state.status === "success" && state.saved ? (
              <Link href="/wishlist" className="text-link-inline">
                {t("status.viewWishlist")}
              </Link>
            ) : null}
          </p>
        </div>
      ) : null}
    </form>
  );
}
