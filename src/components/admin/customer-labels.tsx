import { getTranslations } from "next-intl/server";
import { StatusPill } from "@/components/ui/status-pill";

type CustomerLabelsProps = { isAdmin: boolean; emailVerified: boolean };

/** "Staff" and "Not verified" labels (specs/019-admin-customers-formatting FR-007, research R6). */
export async function CustomerLabels({ isAdmin, emailVerified }: CustomerLabelsProps) {
  if (!isAdmin && emailVerified) return null;
  const t = await getTranslations("admin.customers.labels");
  return (
    <span data-slot="customer-labels" className="inline-flex flex-wrap gap-[6px]">
      {isAdmin ? <StatusPill kind="out">{t("staff")}</StatusPill> : null}
      {emailVerified ? null : <StatusPill kind="neutral">{t("unverified")}</StatusPill>}
    </span>
  );
}
