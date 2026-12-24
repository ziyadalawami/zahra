import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import type { AdminCustomerDetail as CustomerDetail } from "@/lib/admin/customer-admin-store";
import { env } from "@/lib/env";
import { formatCount, formatDate } from "@/lib/locale-format";
import { formatStorePrice } from "@/lib/money";
import { AdminDetails } from "./admin-details";
import { AdminPanel } from "./admin-panel";
import { CustomerLabels } from "./customer-labels";
import { AdminFigure } from "./dashboard/dashboard-summary-cards";

type AdminCustomerDetailProps = {
  customer: CustomerDetail;
  /** The order table and its page links, rendered by the page. */
  orders: ReactNode;
};

const LANGUAGES = ["en", "ar"] as const;

/**
 * One customer's details, figures and orders (specs/019-admin-customers-formatting FR-011,
 * FR-012, FR-022, contracts/ui-customers.md). Only the listed fields: no saved addresses,
 * sessions or payment details.
 */
export async function AdminCustomerDetail({ customer, orders }: AdminCustomerDetailProps) {
  const t = await getTranslations("admin.customers.detail");
  const tLanguages = await getTranslations("admin.customers.languages");
  const format = await getFormatter();
  const language = LANGUAGES.find((code) => code === customer.locale);

  return (
    <div data-slot="admin-customer-detail">
      <ul aria-label={t("summary")} className="mb-4 grid max-w-[640px] grid-cols-2 gap-[10px] lg:gap-4">
        <AdminFigure card="orders" valueSlot="customer-orders" label={t("orders")} value={formatCount(format, customer.orderCount)} />
        <AdminFigure
          card="spent"
          valueSlot="customer-spent"
          label={t("spent")}
          value={formatStorePrice(format, customer.spentMinor, env.STORE_CURRENCY)}
          hint={t("spentHint")}
        />
      </ul>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-5">
        <AdminPanel id="customer-details" title={t("details")}>
          <AdminDetails>
            <dt>{t("name")}</dt>
            <dd>
              <bdi>{customer.name}</bdi>
            </dd>
            <dt>{t("email")}</dt>
            <dd>
              <bdi dir="ltr">{customer.email}</bdi>
            </dd>
            <dt>{t("phone")}</dt>
            <dd data-slot="customer-phone">
              {customer.phone ? <bdi dir="ltr">{customer.phone}</bdi> : <span className="text-muted-foreground">{t("phoneNotGiven")}</span>}
            </dd>
            <dt>{t("joined")}</dt>
            <dd data-slot="customer-joined">{formatDate(format, customer.createdAt, env.STORE_TIME_ZONE)}</dd>
            <dt>{t("language")}</dt>
            <dd data-slot="customer-language">{language ? <bdi>{tLanguages(language)}</bdi> : customer.locale}</dd>
            {customer.isAdmin || !customer.emailVerified ? (
              <>
                <dt>{t("labels")}</dt>
                <dd>
                  <CustomerLabels isAdmin={customer.isAdmin} emailVerified={customer.emailVerified} />
                </dd>
              </>
            ) : null}
          </AdminDetails>
        </AdminPanel>
        <AdminPanel
          id="customer-orders"
          title={t("orders")}
          aside={
            <p className="label-text text-muted-foreground" data-slot="customer-orders-count">
              {t("ordersCount", { count: customer.orderCount })}
            </p>
          }
          className="gap-3 lg:pb-2"
        >
          {orders}
        </AdminPanel>
      </div>
    </div>
  );
}
