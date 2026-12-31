import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminPage } from "@/components/admin/admin-page";
import { CouponEditorForm } from "@/components/admin/coupon-form";
import { resolveLocale } from "@/i18n/resolve-locale";
import { requireAdmin } from "@/lib/admin/access";
import { addDays } from "@/lib/checkout/delivery-date";
import { storeToday } from "@/lib/coupons/coupon-store";
import { env } from "@/lib/env";
import { buildPageMetadata } from "@/lib/page-metadata";

type PageProps = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "admin.coupons" });
  return buildPageMetadata({ title: t("newTitle"), description: t("newDescription"), href: "/admin/coupons/new", noIndex: true });
}

/** Create a coupon (specs/018-discount-coupons FR-018). */
export default async function AdminNewCouponPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const session = await requireAdmin(locale, "/admin/coupons/new");
  const t = await getTranslations({ locale, namespace: "admin.coupons" });
  return (
    <AdminPage section="coupons" userName={session.user.name}>
      <AdminHeading
        back={{ href: "/admin/coupons", label: t("back") }}
        title={t.rich("newHeading", { em: (chunks) => <em>{chunks}</em> })}
        line={t("newDescription")}
      />
      <CouponEditorForm
        currency={env.STORE_CURRENCY}
        initial={{
          code: "",
          kind: "PERCENTAGE",
          percent: "",
          amount: "",
          maxDiscount: "",
          minOrder: "",
          expiresOn: addDays(storeToday(new Date()), 30),
          usageLimit: "100",
          perCustomerLimit: "1",
        }}
      />
    </AdminPage>
  );
}
