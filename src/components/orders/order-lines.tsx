import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Price } from "@/components/catalog/price";
import type { OrderView } from "@/lib/checkout/localize-order";

/**
 * An order's products on the admin order page: photo, name, quantity and unit price, and the line
 * total. The customer's order page draws its own (specs/027-cart-and-checkout research R13).
 */
export async function OrderLines({ order }: { order: Pick<OrderView, "lines" | "currency"> }) {
  const tLine = await getTranslations("orders.line");
  return (
    <ul className="flex flex-col divide-y divide-border">
      {order.lines.map((line, index) => (
        <li key={index} data-slot="order-line" className="flex items-center gap-4 py-3">
          {line.mainImage ? (
            <div className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-sm bg-muted">
              <Image src={line.mainImage.path} alt={line.mainImage.alt} fill sizes="56px" className="object-cover" />
            </div>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-medium break-words text-foreground">{line.name}</span>
            <span className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
              <span>{tLine("quantity", { count: line.quantity })}</span>
              <Price amountMinor={line.unitPriceMinor} currency={order.currency} />
            </span>
          </div>
          <Price amountMinor={line.lineTotalMinor} currency={order.currency} className="text-foreground" />
        </li>
      ))}
    </ul>
  );
}

/** Where an order goes: the recipient, their phone and the address with its notes. */
export function DeliveryAddress({ order }: { order: Pick<OrderView, "recipientName" | "recipientPhone" | "address"> }) {
  return (
    <address className="flex flex-col gap-1 not-italic text-foreground">
      <span className="font-medium">
        <bdi>{order.recipientName}</bdi>
      </span>
      <span className="tabular-nums">
        <bdi dir="ltr">{order.recipientPhone}</bdi>
      </span>
      <span><bdi>{order.address.street}</bdi></span>
      <span><bdi>{order.address.area}</bdi></span>
      <span><bdi>{order.address.city}</bdi></span>
      {order.address.notes ? (
        <span className="whitespace-pre-line text-muted-foreground">
          <bdi>{order.address.notes}</bdi>
        </span>
      ) : null}
    </address>
  );
}
