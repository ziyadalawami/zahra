import { ShoppingBasketIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/empty-state";

/** Checkout with nothing to order (specs/007-checkout FR-004; specs/027-cart-and-checkout FR-015). */
export async function CheckoutEmpty() {
  const t = await getTranslations("checkout.empty");
  return (
    <EmptyState
      slot="checkout-empty"
      look="ring"
      icon={ShoppingBasketIcon}
      title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
      body={t("message")}
      actionLabel={t("shopLink")}
      actionHref="/shop"
      secondAction={{ label: t("occasions"), href: "/occasions" }}
    />
  );
}
