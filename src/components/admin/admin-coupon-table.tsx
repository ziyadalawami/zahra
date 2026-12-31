import { getFormatter, getTranslations } from "next-intl/server";
import { Price } from "@/components/catalog/price";
import { StatusPill, type StatusKind } from "@/components/ui/status-pill";
import { formatCalendarDay, formatCount } from "@/lib/locale-format";
import type { CouponStatus } from "@/lib/coupons/coupon-rules";
import type { AdminCouponRow } from "@/lib/coupons/coupon-admin-store";
import { AdminCard, AdminCardList } from "./admin-card";
import { AdminTable } from "./admin-table";
import { AdminTableLink } from "./admin-table-link";

const KIND: Record<CouponStatus, StatusKind> = { active: "done", disabled: "neutral", expired: "neutral", usedUp: "pending" };

/** The coupon's status as a badge with its name (specs/018-discount-coupons contracts/ui-coupons.md). */
export async function CouponStatusBadge({ status }: { status: CouponStatus }) {
  const t = await getTranslations("admin.coupons.status");
  return (
    <StatusPill kind={KIND[status]} data-slot="coupon-status" data-status={status}>
      {t(status)}
    </StatusPill>
  );
}

/**
 * The coupon list (specs/018-discount-coupons FR-018, FR-019a, contracts/ui-coupons.md
 * "AdminCouponTable", 029 board `AdminCoupons`): cards on phones, a table from 1024 px, where the use
 * count links to the order list filtered by the code, cancelled orders included. On a phone the card
 * is the link, and the coupon's own page has the one to its orders.
 */
export async function AdminCouponTable({ rows, filtered }: { rows: readonly AdminCouponRow[]; filtered: boolean }) {
  const t = await getTranslations("admin.coupons");
  const format = await getFormatter();

  if (rows.length === 0) {
    return (
      <p role="status" className="panel p-6 text-muted-foreground">
        {filtered ? t("emptyFiltered") : t("empty")}
      </p>
    );
  }

  const code = (row: AdminCouponRow) => (
    <bdi dir="ltr" className="tracking-[0.04em]">
      {row.code}
    </bdi>
  );
  const value = (row: AdminCouponRow) =>
    row.kind === "PERCENTAGE"
      ? t("value.percentage", { percent: row.percent ?? 0 })
      : t.rich("value.fixed", { amount: () => <Price amountMinor={row.amountMinor ?? 0} /> });
  const money = (minor: number | null, none: string) =>
    minor === null ? <span className="text-muted-foreground">{none}</span> : <Price amountMinor={minor} />;
  const expires = (row: AdminCouponRow) => formatCalendarDay(format, row.expiresOn);
  const counts = (row: AdminCouponRow) => ({ uses: formatCount(format, row.uses), limit: formatCount(format, row.usageLimit) });

  return (
    <div data-slot="admin-coupon-list">
      <AdminCardList label={t("listLabel")}>
        {rows.map((row) => (
          <li key={row.id} data-slot="admin-coupon-row" data-code={row.code}>
            <AdminCard href={`/admin/coupons/${row.id}`}>
              <span className="flex flex-wrap items-center justify-between gap-2 font-medium">
                {code(row)}
                <CouponStatusBadge status={row.status} />
              </span>
              <span className="mt-[6px] block text-[15px]">
                {row.minOrderMinor === null
                  ? value(row)
                  : t.rich("cardMin", {
                      discount: () => value(row),
                      amount: () => <Price amountMinor={row.minOrderMinor ?? 0} />,
                    })}
              </span>
              <span className="label-text mt-[2px] block text-muted-foreground">
                {t("cardUses", { ...counts(row), date: expires(row) })}
              </span>
            </AdminCard>
          </li>
        ))}
      </AdminCardList>

      <AdminTable label={t("listLabel")}>
        <thead>
          <tr>
            {(["code", "value", "maxDiscount", "minOrder", "expiresOn", "uses", "perCustomer", "status"] as const).map((column) => (
              <th key={column} scope="col">
                {t(`columns.${column}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} data-slot="admin-coupon-row" data-code={row.code}>
              <td>
                <AdminTableLink href={`/admin/coupons/${row.id}`}>{code(row)}</AdminTableLink>
              </td>
              <td className="whitespace-nowrap">{value(row)}</td>
              <td>{money(row.kind === "PERCENTAGE" ? row.maxDiscountMinor : row.amountMinor, t("noMaximum"))}</td>
              <td>{money(row.minOrderMinor, t("preview.anyOrder"))}</td>
              <td className="whitespace-nowrap">{expires(row)}</td>
              <td className="whitespace-nowrap tabular-nums" data-slot="coupon-uses">
                {/* The name starts with the visible "3 of 50", so voice control can use what is shown (WCAG 2.5.3). */}
                <AdminTableLink
                  href={{ pathname: "/admin/orders", query: { coupon: row.code } }}
                  label={t("usesLink", { code: row.code, ...counts(row) })}
                  className="underline decoration-ink/35"
                >
                  {t("usesOf", counts(row))}
                </AdminTableLink>
              </td>
              <td className="tabular-nums">{formatCount(format, row.perCustomerLimit)}</td>
              <td>
                <CouponStatusBadge status={row.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </AdminTable>
    </div>
  );
}
