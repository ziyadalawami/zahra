import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminPage } from "@/components/admin/admin-page";
import { DeliveryBookingsTable } from "@/components/admin/delivery-bookings-table";
import { DeliverySettingsForm } from "@/components/admin/delivery-settings-form";
import { resolveLocale } from "@/i18n/resolve-locale";
import { requireAdmin } from "@/lib/admin/access";
import { readDeliveryBookings } from "@/lib/admin/delivery-settings-store";
import { storeDateTime } from "@/lib/checkout/delivery-date";
import { readDeliveryConfig } from "@/lib/checkout/delivery-store";
import { env } from "@/lib/env";
import { formatMinorForInput, minorUnitDigits } from "@/lib/money";
import { buildPageMetadata } from "@/lib/page-metadata";

type PageProps = { params: Promise<{ locale: string }> };

// Staff settings, read on every request (specs/012-delivery-slots-fee FR-016–FR-020). No loading.tsx.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "admin.delivery" });
  return buildPageMetadata({ title: t("title"), description: t("description"), href: "/admin/delivery", noIndex: true });
}

/** Delivery slots, their capacity and the fee, with the next seven days' bookings. */
export default async function AdminDeliveryPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const session = await requireAdmin(locale, "/admin/delivery");
  const t = await getTranslations({ locale, namespace: "admin.delivery" });
  const config = await readDeliveryConfig();
  const today = storeDateTime(new Date(), env.STORE_TIME_ZONE).date;
  const days = await readDeliveryBookings(today);
  return (
    <AdminPage section="delivery" userName={session.user.name}>
      <AdminHeading title={t("title")} line={t("description")} />
      {/* The admin columns, but the week goes under the form where its four columns would not fit beside it. */}
      <div className="flex flex-wrap items-start gap-4 lg:gap-5 *:min-w-0 *:basis-full lg:first:*:flex-[7_1_400px] lg:last:*:flex-[5_1_330px]">
        <DeliverySettingsForm
          slots={config.slots.map(({ key, startMinute, endMinute, capacity, enabled }) => ({
            key,
            startMinute,
            endMinute,
            capacity,
            enabled,
          }))}
          fee={formatMinorForInput(config.feeMinor, minorUnitDigits(env.STORE_CURRENCY))}
          currency={env.STORE_CURRENCY}
          version={config.version}
        />
        <DeliveryBookingsTable days={days} slots={config.slots} />
      </div>
    </AdminPage>
  );
}
