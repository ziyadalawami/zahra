import { getFormatter, getTranslations } from "next-intl/server";
import { Price } from "@/components/catalog/price";
import { DeliverySlotText } from "@/components/orders/delivery-slot-text";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import type { AdminOrderRow } from "@/lib/admin/order-admin-store";
import { utcDateToIsoDate } from "@/lib/checkout/delivery-date";
import type { SlotParam } from "@/lib/checkout/delivery-slots";
import { orderSlot } from "@/lib/checkout/localize-order";
import { formatOrderNumber } from "@/lib/checkout/order-rules";
import { env } from "@/lib/env";
import { formatDate, formatDeliveryDate } from "@/lib/locale-format";
import { AdminCard, AdminCardList } from "./admin-card";
import { AdminPaymentLabel } from "./admin-payment-label";
import { AdminTable } from "./admin-table";
import { AdminTableLink } from "./admin-table-link";
import { cn } from "@/lib/utils";

type AdminOrderTableProps = {
  rows: readonly AdminOrderRow[];
  /** True when a status filter or search is active, for the empty message. */
  filtered: boolean;
  /** A customer's own orders: number, placed, total and status only. */
  short?: boolean;
};

const COLUMNS = ["number", "placed", "delivery", "recipient", "total", "status", "payment"] as const;
const SHORT_COLUMNS = ["number", "placed", "total", "status"] as const;

/**
 * The order list (specs/008-admin-panel FR-018, 029 FR-018, FR-022, board `AdminOrders`): a table
 * from 1024 px, cards on phones. The payment is one label; its method and the coupon are on the
 * order's own page.
 */
export async function AdminOrderTable({ rows, filtered, short = false }: AdminOrderTableProps) {
  const t = await getTranslations("admin.orders");
  const tSlots = await getTranslations("delivery.slots");
  const format = await getFormatter();

  if (rows.length === 0) {
    return (
      <p role="status" className={cn("text-muted-foreground", short ? "pb-3" : "panel p-6")}>
        {filtered ? t("emptyFiltered") : t("empty")}
      </p>
    );
  }

  const items = rows.map((row) => ({
    ...row,
    number: (
      <bdi dir="ltr" className="whitespace-nowrap tabular-nums">
        {formatOrderNumber(row.orderNumber)}
      </bdi>
    ),
    placed: formatDate(format, row.placedAt, env.STORE_TIME_ZONE),
    delivery: formatDeliveryDate(format, utcDateToIsoDate(row.deliveryDate)),
    slot: orderSlot(row),
    total: <Price amountMinor={row.totalMinor} currency={row.currency} />,
  }));
  const columns = short ? SHORT_COLUMNS : COLUMNS;

  return (
    <div data-slot="admin-order-list">
      <AdminCardList label={t("listLabel")}>
        {items.map((item) => (
          <li key={item.id} data-slot="admin-order-row" data-order-number={item.orderNumber}>
            <AdminCard href={`/admin/orders/${item.orderNumber}`}>
              <span className="flex justify-between gap-2 font-medium">
                {item.number}
                {item.total}
              </span>
              <span className="label-text mt-1 block break-words text-muted-foreground">
                {short ? (
                  item.placed
                ) : (
                  <>
                    {item.delivery}
                    {item.slot ? <span className="before:mx-[0.35em] before:content-['·'/'']">{tSlots(item.slot.key.toLowerCase() as SlotParam)}</span> : null}
                    {/* The dot stays outside the name: inside, it would follow the name's own direction. */}
                    <span className="before:mx-[0.35em] before:content-['·'/'']">
                      <bdi>{item.recipientName}</bdi>
                    </span>
                  </>
                )}
              </span>
              <span className="mt-[10px] flex flex-wrap gap-[6px]">
                <OrderStatusBadge status={item.status} />
                {short ? null : <AdminPaymentLabel order={item} />}
              </span>
            </AdminCard>
          </li>
        ))}
      </AdminCardList>

      <AdminTable label={t("listLabel")} bare={short}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {t(`columns.${column}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} data-slot="admin-order-row" data-order-number={item.orderNumber}>
              <td>
                <AdminTableLink href={`/admin/orders/${item.orderNumber}`}>{item.number}</AdminTableLink>
              </td>
              <td className="whitespace-nowrap">{item.placed}</td>
              {short ? null : (
                <>
                  <td>
                    {item.delivery}
                    <DeliverySlotText slot={item.slot} className="block text-[13px] text-muted-foreground" />
                  </td>
                  <td className="max-w-48 break-words">
                    <bdi>{item.recipientName}</bdi>
                  </td>
                </>
              )}
              <td className="whitespace-nowrap">{item.total}</td>
              <td>
                <OrderStatusBadge status={item.status} />
              </td>
              {short ? null : (
                <td>
                  <AdminPaymentLabel order={item} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </AdminTable>
    </div>
  );
}
