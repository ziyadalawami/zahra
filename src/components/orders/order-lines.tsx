import { DOT_BEFORE } from "@/components/ui/dot-before";
import { getTranslations } from "next-intl/server";
import { Price } from "@/components/catalog/price";
import { ProductThumb } from "@/components/catalog/product-thumb";
import type { OrderView } from "@/lib/checkout/localize-order";

/**
 * An order's products on the admin order page (specs/029-admin-pages, board `AdminOrder`): photo,
 * name, quantity and unit price, and the line total. The customer's order page draws its own
 * (specs/027-cart-and-checkout research R13).
 */
export async function OrderLines({ order }: { order: Pick<OrderView, "lines" | "currency"> }) {
  const tLine = await getTranslations("orders.line");
  return (
    <ul>
      {order.lines.map((line, index) => (
        <li key={index} data-slot="order-line" className="flex items-center gap-3 border-b border-pomegranate/10 py-3 first:pt-0 last:border-b-0 last:pb-0">
          <ProductThumb image={line.mainImage} />
          <span className="min-w-0 flex-1">
            <span className="block font-medium break-words text-ink">{line.name}</span>
            <span className="label-text block text-muted-foreground">
              {tLine("quantity", { count: line.quantity })}
              <span className={DOT_BEFORE}>
                <Price amountMinor={line.unitPriceMinor} currency={order.currency} />
              </span>
            </span>
          </span>
          <Price amountMinor={line.lineTotalMinor} currency={order.currency} className="shrink-0 font-medium text-ink" />
        </li>
      ))}
    </ul>
  );
}
