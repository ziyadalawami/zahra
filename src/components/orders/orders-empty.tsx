import { PackageIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/empty-state";

/** "My orders" before the first order (specs/007-checkout FR-024a, 028 FR-020). */
export async function OrdersEmpty() {
  const t = await getTranslations("orders.empty");
  return (
    <EmptyState
      slot="orders-empty"
      icon={PackageIcon}
      title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
      body={t("message")}
      actionLabel={t("shopLink")}
      actionHref="/shop"
      secondAction={{ label: t("occasions"), href: "/occasions" }}
    />
  );
}
