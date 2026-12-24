import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { AdminNotice } from "@/components/admin/admin-notice";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminPage } from "@/components/admin/admin-page";
import { CouponStatusBadge } from "@/components/admin/admin-coupon-table";
import { CouponEnabledForm } from "@/components/admin/coupon-enabled-form";
import { CouponEditorForm } from "@/components/admin/coupon-form";
import { TextLink } from "@/components/layout/text-link";
import { resolveLocale } from "@/i18n/resolve-locale";
import { requireAdmin } from "@/lib/admin/access";
import { readCoupon } from "@/lib/coupons/coupon-admin-store";
import { env } from "@/lib/env";
import { currencyFractionDigits, formatMinorForInput } from "@/lib/money";
import { buildPageMetadata } from "@/lib/page-metadata";
import { sweepOverduePayments } from "@/lib/payments/payment-expiry";
import { formatCount } from "@/lib/locale-format";

type PageProps = {
  params: Promise<{ locale: string; couponId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamic = "force-dynamic";

const COUPON_ID = /^[a-z0-9]{20,40}$/;
const NOTICES = ["created", "saved", "enabled", "disabled"] as const;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "admin.coupons" });
  return buildPageMetadata({ title: t("title"), description: t("description"), href: "/admin/coupons", noIndex: true });
}

/** Edit, disable or enable a coupon, with its use count (specs/018-discount-coupons FR-019–FR-023). */
export default async function AdminCouponPage({ params, searchParams }: PageProps) {
  const locale = await resolveLocale(params);
  const { couponId } = await params;
  const valid = COUPON_ID.test(couponId);
  const session = await requireAdmin(locale, valid ? `/admin/coupons/${couponId}` : "/admin/coupons");
  if (valid) await sweepOverduePayments("render");
  const coupon = valid ? await readCoupon(couponId) : null;
  if (!coupon) notFound();

  const t = await getTranslations({ locale, namespace: "admin.coupons" });
  const format = await getFormatter();
  const noticeParam = (await searchParams).notice;
  const notice = NOTICES.find((key) => key === noticeParam) ?? null;
  const digits = currencyFractionDigits(env.STORE_CURRENCY);
  const money = (minor: number | null) => (minor === null ? "" : formatMinorForInput(minor, digits));

  return (
    <AdminPage section="coupons" userName={session.user.name}>
      <AdminHeading
        back={{ href: "/admin/coupons", label: t("back") }}
        title={t.rich("editHeading", {
          code: coupon.code,
          em: (chunks) => (
            <em>
              <bdi dir="ltr">{chunks}</bdi>
            </em>
          ),
        })}
        line={t("editDescription")}
      />
      {notice ? (
        <AdminNotice tone="success" className="mb-4 max-w-[880px]">
          {t(`notice.${notice}`)}
        </AdminNotice>
      ) : null}
      <section aria-label={t("columns.status")} className="panel mb-4 flex max-w-[880px] flex-col gap-4 p-5 lg:p-7">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <CouponStatusBadge status={coupon.status} />
          <TextLink
            kind="inline"
            href={{ pathname: "/admin/orders", query: { coupon: coupon.code } }}
            data-slot="coupon-uses"
            className="text-[15px] tabular-nums"
          >
            {t("form.usesSoFar", { uses: formatCount(format, coupon.uses), limit: formatCount(format, coupon.usageLimit) })}
          </TextLink>
        </div>
        <CouponEnabledForm id={coupon.id} version={coupon.version} enabled={coupon.enabled} />
      </section>
      <CouponEditorForm
        coupon={{ id: coupon.id, version: coupon.version, hasOrders: coupon.hasOrders }}
        initial={{
          code: coupon.code,
          kind: coupon.kind,
          percent: coupon.percent === null ? "" : String(coupon.percent),
          amount: money(coupon.amountMinor),
          maxDiscount: money(coupon.maxDiscountMinor),
          minOrder: money(coupon.minOrderMinor),
          expiresOn: coupon.expiresOn,
          usageLimit: String(coupon.usageLimit),
          perCustomerLimit: String(coupon.perCustomerLimit),
        }}
      />
    </AdminPage>
  );
}
