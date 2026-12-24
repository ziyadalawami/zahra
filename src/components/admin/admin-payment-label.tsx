import { getTranslations } from "next-intl/server";
import { StatusPill, type StatusKind } from "@/components/ui/status-pill";
import { adminPaymentLabel, type AdminPaymentInput, type AdminPaymentLabelKey } from "@/lib/admin/admin-payment-label";

const KIND: Record<AdminPaymentLabelKey, StatusKind> = {
  refundNeeded: "preparing",
  refunded: "neutral",
  paid: "done",
  failed: "failed",
  cash: "neutral",
  unpaid: "pending",
};

/** An order's payment as staff see it at a glance: one label (specs/029-admin-pages FR-022, research R7). */
export async function AdminPaymentLabel({ order }: { order: AdminPaymentInput }) {
  const t = await getTranslations("admin.orders.payment");
  const key = adminPaymentLabel(order);
  const text = {
    refundNeeded: "refundNeeded",
    refunded: "refunded",
    paid: "status.paid",
    failed: "status.failed",
    cash: "method.cashOnDelivery",
    unpaid: "status.unpaid",
  } as const satisfies Record<AdminPaymentLabelKey, string>;
  return (
    <StatusPill kind={KIND[key]} data-slot="admin-order-payment" data-payment={key}>
      {t(text[key])}
    </StatusPill>
  );
}
