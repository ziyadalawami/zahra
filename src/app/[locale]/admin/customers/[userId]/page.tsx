import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AdminCustomerDetail } from "@/components/admin/admin-customer-detail";
import { AdminOrderTable } from "@/components/admin/admin-order-table";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminPage } from "@/components/admin/admin-page";
import { PaginationLinks } from "@/components/admin/pagination-links";
import { resolveLocale } from "@/i18n/resolve-locale";
import { requireAdmin } from "@/lib/admin/access";
import { readAdminCustomer } from "@/lib/admin/customer-admin-store";
import { listAdminOrders } from "@/lib/admin/order-admin-store";
import { env } from "@/lib/env";
import { formatDate } from "@/lib/locale-format";
import { buildPageMetadata } from "@/lib/page-metadata";
import { sweepOverduePayments } from "@/lib/payments/payment-expiry";

type PageProps = {
  params: Promise<{ locale: string; userId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamic = "force-dynamic";

const userIdSchema = z.string().min(1).max(100);
const pageSchema = z.preprocess(
  (value) => (Array.isArray(value) ? value[0] : value),
  z.coerce.number().int().min(1).catch(1).default(1),
);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { userId } = await params;
  const t = await getTranslations({ locale, namespace: "admin.customers" });
  // Never the customer's name: metadata runs without the admin check.
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    href: `/admin/customers/${encodeURIComponent(userId)}`,
    noIndex: true,
  });
}

/**
 * One customer's details, figures and orders (specs/019-admin-customers-formatting US3,
 * FR-011–FR-012, contracts/routes.md). Read-only.
 */
export default async function AdminCustomerPage({ params, searchParams }: PageProps) {
  const locale = await resolveLocale(params);
  const { userId: rawUserId } = await params;
  const parsed = userIdSchema.safeParse(rawUserId);
  const page = pageSchema.parse((await searchParams).page);
  const path = parsed.success ? `/admin/customers/${parsed.data}` : "/admin/customers";
  const session = await requireAdmin(locale, `${path}${page > 1 ? `?page=${page}` : ""}`);
  if (!parsed.success) notFound();
  const userId = parsed.data;
  // Cancel overdue card orders before listing them (CLAUDE.md "Payments").
  await sweepOverduePayments("render");
  const customer = await readAdminCustomer(userId);
  if (!customer) notFound();
  const orders = await listAdminOrders({ userId, page });
  const t = await getTranslations({ locale, namespace: "admin.customers.detail" });
  const tCustomers = await getTranslations({ locale, namespace: "admin.customers" });
  const format = await getFormatter();

  return (
    <AdminPage section="customers" userName={session.user.name}>
      <AdminHeading
        back={{ href: "/admin/customers", label: t("back") }}
        title={<bdi>{customer.name}</bdi>}
        line={tCustomers("since", { date: formatDate(format, customer.createdAt, env.STORE_TIME_ZONE) })}
      />
      <AdminCustomerDetail
        customer={customer}
        orders={
          <>
            <AdminOrderTable rows={orders.rows} filtered={false} short />
            <PaginationLinks pathname={`/admin/customers/${customer.id}`} page={orders.page} pageCount={orders.pageCount} query={{}} />
          </>
        }
      />
    </AdminPage>
  );
}
