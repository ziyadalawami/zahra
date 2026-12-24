import { getTranslations } from "next-intl/server";
import { StatusPill, type StatusKind } from "@/components/ui/status-pill";
import { orderStatusKey, type OrderStatusValue } from "@/lib/checkout/order-status";

const KIND: Record<OrderStatusValue, StatusKind> = {
  PENDING: "pending",
  PREPARING: "preparing",
  OUT_FOR_DELIVERY: "out",
  DELIVERED: "done",
  CANCELLED: "neutral",
};

/** An order's status in a word, never colour alone (specs/007-checkout FR-023, 028 research R3). */
export async function OrderStatusBadge({ status }: { status: OrderStatusValue }) {
  const t = await getTranslations("orders.status");
  return (
    <StatusPill kind={KIND[status]} data-slot="order-status" data-status={status}>
      {t(orderStatusKey(status))}
    </StatusPill>
  );
}
