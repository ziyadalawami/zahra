import { ChevronDownIcon } from "lucide-react";
import Form from "next/form";
import { useLocale, useTranslations } from "next-intl";
import { TextLink } from "@/components/layout/text-link";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { getPathname } from "@/i18n/navigation";
import { DELIVERY_SLOT_KEYS, slotParam, type SlotParam } from "@/lib/checkout/delivery-slots";
import { ORDER_STATUSES, orderStatusKey, type OrderStatusValue } from "@/lib/checkout/order-status";
import { AdminField } from "./admin-field";
import { FilterLinks } from "./filter-links";
import { SubmitButton } from "./submit-button";

type OrderListFiltersProps = {
  /** The query in use, rebuilt from checked values, without the page. */
  kept: Record<string, string>;
  status?: OrderStatusValue;
  q?: string;
  /** Delivery date and slot filters (specs/012-delivery-slots-fee FR-023). */
  date?: string;
  slot?: SlotParam | "none";
  /** Payment status filter (specs/015-card-payments FR-021). */
  payment?: "paid" | "unpaid" | "failed";
  /** Coupon code filter (specs/018-discount-coupons FR-019a). */
  coupon?: string;
  /** True when `q` isn't an order number; the field shows the error. */
  invalidNumber: boolean;
};

const without = (kept: Record<string, string>, ...keys: string[]) =>
  Object.fromEntries(Object.entries(kept).filter(([key]) => !keys.includes(key)));

/**
 * The order list's status links and its search form (specs/029-admin-pages FR-019, FR-020,
 * research R6, board `AdminOrders`). The form is a GET form with the number and, behind "More
 * filters", the delivery date, time slot, payment and coupon; a hidden field carries the chosen
 * status. All of it works without JavaScript and stays in the address.
 */
export function OrderListFilters({ kept, status, q, date, slot, payment, coupon, invalidNumber }: OrderListFiltersProps) {
  const t = useTranslations("admin.orders");
  const tCommon = useTranslations("admin.common");
  const tSlots = useTranslations("delivery.slots");
  const locale = useLocale();
  const moreInUse = Boolean(date || slot || payment || coupon);
  const rest = without(kept, "status");
  const statuses = [
    { key: "all", href: { pathname: "/admin/orders" as const, query: rest }, label: t("status.all"), current: !status },
    ...ORDER_STATUSES.map((value) => ({
      key: value as string,
      href: { pathname: "/admin/orders" as const, query: { ...rest, status: value } },
      label: t(`status.${orderStatusKey(value)}`),
      current: status === value,
    })),
  ];

  return (
    <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
      <FilterLinks label={t("status.legend")} slot="order-status-filter" links={statuses} className="lg:pt-[26px]" />
      {/* Keyed by the query, so the fields follow a link that changes it. */}
      <Form
        key={JSON.stringify(kept)}
        action={getPathname({ locale, href: "/admin/orders" })}
        data-slot="order-list-filters"
        className="flex w-full flex-col gap-3 lg:w-[420px] lg:shrink-0"
      >
        {status ? <input type="hidden" name="status" value={status} /> : null}
        <AdminField
          id="order-search"
          label={t("search.label")}
          hint={t("search.hint")}
          hintId="order-search-hint"
          error={invalidNumber ? t("search.invalid") : null}
          errorId="order-search-error"
        >
          <div className="flex gap-2">
            <Input
              id="order-search"
              name="q"
              dir="ltr"
              defaultValue={q ?? ""}
              maxLength={20}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={invalidNumber || undefined}
              aria-describedby={invalidNumber ? "order-search-hint order-search-error" : "order-search-hint"}
              className="flex-1"
            />
            <SubmitButton pendingLabel={tCommon("searching")}>{t("search.submit")}</SubmitButton>
          </div>
        </AdminField>
        <details data-slot="order-more-filters" open={moreInUse} className="group/more">
          <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-[6px] text-[15px] font-medium text-ink underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
            {t("filters.more")}
            <ChevronDownIcon
              aria-hidden="true"
              strokeWidth={1.25}
              className="size-[18px] transition-transform duration-200 group-open/more:rotate-180 motion-reduce:duration-0"
            />
          </summary>
          <div className="panel mt-1 grid grid-cols-1 gap-3 p-4 lg:grid-cols-2">
            <AdminField id="order-date" label={t("filters.date")}>
              <Input size="sm" id="order-date" type="date" name="date" defaultValue={date ?? ""} />
            </AdminField>
            <AdminField id="order-slot" label={t("filters.slot")}>
              <Select size="sm" id="order-slot" name="slot" defaultValue={slot ?? ""}>
                <option value="">{t("filters.slotAny")}</option>
                {DELIVERY_SLOT_KEYS.map((key) => (
                  <option key={key} value={slotParam(key)}>
                    {tSlots(slotParam(key))}
                  </option>
                ))}
                <option value="none">{t("filters.slotNone")}</option>
              </Select>
            </AdminField>
            <AdminField id="order-payment" label={t("filters.payment")}>
              <Select size="sm" id="order-payment" name="payment" defaultValue={payment ?? ""}>
                <option value="">{t("filters.paymentAny")}</option>
                <option value="paid">{t("payment.status.paid")}</option>
                <option value="unpaid">{t("payment.status.unpaid")}</option>
                <option value="failed">{t("payment.status.failed")}</option>
              </Select>
            </AdminField>
            <AdminField id="order-coupon" label={t("filters.coupon")}>
              <Input
                size="sm"
                id="order-coupon"
                name="coupon"
                dir="ltr"
                defaultValue={coupon ?? ""}
                maxLength={64}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
              />
            </AdminField>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 lg:col-span-2">
              <SubmitButton size="sm" variant="outline" pendingLabel={tCommon("searching")}>
                {t("filters.apply")}
              </SubmitButton>
              {moreInUse ? (
                <TextLink
                  kind="inline"
                  href={{ pathname: "/admin/orders", query: without(kept, "date", "slot", "payment", "coupon") }}
                  data-slot="order-clear-more"
                  className="text-[15px] font-medium"
                >
                  {t("filters.clearMore")}
                </TextLink>
              ) : null}
            </div>
          </div>
        </details>
      </Form>
    </div>
  );
}
