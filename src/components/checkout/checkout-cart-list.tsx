import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import type { CartView } from "@/lib/cart/localize-cart";
import { env } from "@/lib/env";
import { formatStorePrice } from "@/lib/money";

/**
 * The products being ordered, in the kraft tag of both checkout steps (specs/007-checkout
 * contracts/ui-checkout.md "CheckoutCartList"; specs/027-cart-and-checkout research R3). Prices come
 * from the server in minor units; the totals follow in `DeliveryCharges`.
 */
export async function CheckoutCartList({ cart }: { cart: Pick<CartView, "lines"> }) {
  const t = await getTranslations("checkout.cart");
  const format = await getFormatter();
  return (
    <ul data-slot="checkout-cart" className="mt-[14px] border-b border-pomegranate/[.18] pb-[10px]">
      {cart.lines.map((line) => (
        <li key={line.slug} data-slot="checkout-line" className="flex items-center gap-3 py-2">
          <span className="relative h-[55px] w-11 shrink-0 overflow-hidden rounded-[6px] bg-photo-ground">
            {line.mainImage ? (
              <Image src={line.mainImage.path} alt={line.mainImage.alt} fill sizes="44px" className="object-cover" />
            ) : null}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-display leading-snug font-light break-words text-foreground">{line.name}</span>
            <span className="text-[13px] text-muted-foreground">{t("quantity", { count: line.quantity })}</span>
          </span>
          <span data-slot="checkout-line-total" className="text-[15px] text-foreground tabular-nums">
            {formatStorePrice(format, line.lineTotalMinor, env.STORE_CURRENCY)}
          </span>
        </li>
      ))}
    </ul>
  );
}
