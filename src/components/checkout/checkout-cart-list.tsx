import { getTranslations } from "next-intl/server";
import { Price } from "@/components/catalog/price";
import { ProductThumb } from "@/components/catalog/product-thumb";
import type { CartView } from "@/lib/cart/localize-cart";

/**
 * The products being ordered, in the kraft tag of both checkout steps (specs/007-checkout
 * contracts/ui-checkout.md "CheckoutCartList"; specs/027-cart-and-checkout research R3). Prices come
 * from the server in minor units; the totals follow in `DeliveryCharges`.
 */
export async function CheckoutCartList({ cart }: { cart: Pick<CartView, "lines"> }) {
  const t = await getTranslations("checkout.cart");
  return (
    <ul data-slot="checkout-cart" className="mt-[14px] border-b border-pomegranate/[.18] pb-[10px]">
      {cart.lines.map((line) => (
        <li key={line.slug} data-slot="checkout-line" className="flex items-center gap-3 py-2">
          <ProductThumb image={line.mainImage} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-display leading-snug font-light break-words text-foreground">{line.name}</span>
            <span className="text-[13px] text-muted-foreground">{t("quantity", { count: line.quantity })}</span>
          </span>
          <Price amountMinor={line.lineTotalMinor} className="text-[15px] text-foreground" />
        </li>
      ))}
    </ul>
  );
}
