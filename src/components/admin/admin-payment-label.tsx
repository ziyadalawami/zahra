import { getTranslations } from "next-intl/server";
import { StatusPill, type StatusKind } from "@/components/ui/status-pill";
import { adminPaymentLabel, type AdminPaymentInput, type AdminPaymentLabelKey } from "@/lib/admin/admin-payment-label";

const LABELS = {
  refundNeeded: { kind: "preparing", text: "refundNeeded" },
  refunded: { kind: "neutral", text: "refunded" },
  paid: { kind: "done", text: "status.paid" },
  failed: { kind: "failed", text: "status.failed" },
  cash: { kind: "neutral", text: "method.cashOnDelivery" },
  unpaid: { kind: "pending", text: "status.unpaid" },
} as const satisfies Record<AdminPaymentLabelKey, { kind: StatusKind; text: string }>;

/** An order's payment as staff see it at a glance: one label (specs/029-admin-pages FR-022, research R7). */
export async function AdminPaymentLabel({ order }: { order: AdminPaymentInput }) {
  const t = await getTranslations("admin.orders.payment");
  const key = adminPaymentLabel(order);
  const { kind, text } = LABELS[key];
  return (
    <StatusPill kind={kind} data-slot="admin-order-payment" data-payment={key}>
      {t(text)}
    </StatusPill>
  );
}
