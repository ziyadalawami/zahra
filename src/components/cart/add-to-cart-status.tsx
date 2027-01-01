import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { CartActionState } from "@/lib/cart/action-state";
import { cn } from "@/lib/utils";

type AddToCartStatusProps = { state: CartActionState; productName: string };

/** The answer to an add, in the page, for visitors without JavaScript (006 FR-006). */
export function AddToCartStatus({ state, productName }: AddToCartStatusProps) {
  const t = useTranslations("cart");
  if (state.status === "idle") return null;
  return (
    <div className="fold">
      <p
        role="status"
        data-slot="add-to-cart-status"
        className={cn("text-sm leading-6", state.status === "error" ? "text-destructive" : "text-muted-foreground")}
      >
        {state.status === "error"
          ? t(`errors.${state.error}`)
          : state.notice === "stockCapped"
            ? t("toast.stockCapped", { name: state.productName ?? productName, available: state.available ?? 0 })
            : t(state.notice === "addedCapped" ? "toast.addedCapped" : "toast.added", {
                name: state.productName ?? productName,
              })}{" "}
        {state.status === "success" ? (
          <Link href="/cart" className="text-link-inline">
            {t("toast.viewCart")}
          </Link>
        ) : null}
      </p>
    </div>
  );
}
