import { getTranslations } from "next-intl/server";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { TextLink } from "@/components/layout/text-link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { MAX_ORDERS_PER_DAY, MAX_OPEN_ORDERS, type OrderLimitError } from "@/lib/checkout/order-rules";

/** Shown instead of the form when an order limit is reached (specs/007-checkout FR-020a). */
export async function OrderLimitNotice({ kind }: { kind: OrderLimitError }) {
  const t = await getTranslations("checkout.limits");
  return (
    <Alert still role="status" data-slot="order-limit-notice">
      <AlertTitle>{t("title")}</AlertTitle>
      <AlertDescription className="flex flex-col gap-3">
        <p>{kind === "pendingLimit" ? t("pending", { max: MAX_OPEN_ORDERS }) : t("daily", { max: MAX_ORDERS_PER_DAY })}</p>
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          <TextLink kind="single" href="/orders">
            {t("ordersLink")}
            <PendingLinkIndicator />
          </TextLink>
          <TextLink kind="single" href="/contact">
            {t("contactLink")}
            <PendingLinkIndicator />
          </TextLink>
        </p>
      </AlertDescription>
    </Alert>
  );
}
