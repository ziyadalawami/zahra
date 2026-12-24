import type { CSSProperties } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import type { SalesSummary } from "@/lib/admin/dashboard-store";
import { env } from "@/lib/env";
import { formatCount } from "@/lib/locale-format";
import { formatStorePrice } from "@/lib/money";

type SummaryCardsProps = { summary: SalesSummary; newCustomers: number };

type CardKey = "totalSales" | "paidOrders" | "averageOrder" | "newCustomers";

/**
 * The four figures for the period (specs/022-admin-dashboard FR-008 to FR-011; 029 board `.kp`): two
 * a row on phones, four from 1024 px. Amounts are exact, because staff reconcile them.
 */
export async function DashboardSummaryCards({ summary, newCustomers }: SummaryCardsProps) {
  const t = await getTranslations("admin.dashboard.cards");
  const format = await getFormatter();
  const cards: { key: CardKey; value: string; hint?: string }[] = [
    { key: "totalSales", value: formatStorePrice(format, summary.salesMinor, env.STORE_CURRENCY) },
    { key: "paidOrders", value: formatCount(format, summary.paidOrders), hint: t("paidOrdersHint") },
    { key: "averageOrder", value: formatStorePrice(format, summary.averageMinor, env.STORE_CURRENCY) },
    { key: "newCustomers", value: formatCount(format, newCustomers) },
  ];

  return (
    <section aria-label={t("label")} data-slot="dashboard-summary">
      <ul className="grid grid-cols-2 gap-[10px] lg:grid-cols-4 lg:gap-4">
        {cards.map(({ key, value, hint }) => (
          <AdminFigure key={key} card={key} label={t(key)} value={value} hint={hint} />
        ))}
      </ul>
    </section>
  );
}

/**
 * One figure on a card (boards `.kp`): a list item, also on a customer's page. A figure too long for
 * its card gets smaller type (a digit is about 0.6 em wide), so it stays on one line.
 */
export function AdminFigure({
  card,
  valueSlot = "dashboard-card-value",
  label,
  value,
  hint,
}: {
  card: string;
  valueSlot?: string;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <li data-slot="dashboard-card" data-card={card} className="panel @container min-w-0 p-4 lg:p-[22px]">
      <p className="label-text text-muted-foreground">{label}</p>
      <p
        data-slot={valueSlot}
        style={{ "--fit": `${150 / value.length}cqi` } as CSSProperties}
        className="mt-2 font-display text-[length:min(30px,var(--fit))] leading-[1.1] font-light text-ink tabular-nums lg:text-[length:min(38px,var(--fit))]"
      >
        {value}
      </p>
      {hint ? <p className="mt-[6px] text-[13px] leading-[1.45] text-muted-foreground">{hint}</p> : null}
    </li>
  );
}
