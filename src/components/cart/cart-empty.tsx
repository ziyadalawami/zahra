import { ShoppingBasketIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/empty-state";

/** The empty cart (specs/006-shopping-cart FR-013; specs/027-cart-and-checkout FR-015): a short message and two ways on. */
export async function CartEmpty() {
  const t = await getTranslations("cart.empty");
  return (
    <EmptyState
      slot="cart-empty"
      look="ring"
      icon={ShoppingBasketIcon}
      title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
      body={t("body")}
      actionLabel={t("shop")}
      actionHref="/shop"
      secondAction={{ label: t("occasions"), href: "/occasions" }}
    />
  );
}
