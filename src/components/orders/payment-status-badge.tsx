import { getTranslations } from "next-intl/server";
import { StatusPill, type StatusKind } from "@/components/ui/status-pill";
import type { PaymentMethodValue, PaymentStatusValue } from "@/lib/payments/payment-rules";

type Look = { kind: StatusKind; key: "unpaid" | "cashDue" | "paid" | "failed" };

function look(method: PaymentMethodValue, status: PaymentStatusValue): Look {
  if (status === "PAID") return { kind: "done", key: "paid" };
  if (status === "FAILED") return { kind: "failed", key: "failed" };
  if (method === "CASH_ON_DELIVERY") return { kind: "neutral", key: "cashDue" };
  return { kind: "pending", key: "unpaid" };
}

/**
 * An order's payment status in words, never colour alone (specs/015-card-payments contracts/ui.md,
 * 028 research R3). An unpaid cash order reads "Pay on delivery", not "Waiting for payment".
 */
export async function PaymentStatusBadge({ method, status }: { method: PaymentMethodValue; status: PaymentStatusValue }) {
  const t = await getTranslations("orders.payment.status");
  const { kind, key } = look(method, status);
  return (
    <StatusPill kind={kind} data-slot="payment-status" data-status={status} data-method={method}>
      {t(key)}
    </StatusPill>
  );
}
