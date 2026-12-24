"use client";

import { ArrowRightIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useActionState, useId, useState } from "react";
import { useConfirmFocus } from "./use-confirm-focus";
import { changeOrderStatusAction, type OrderStatusActionData } from "@/app/[locale]/admin/orders/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Link } from "@/i18n/navigation";
import { INITIAL_ADMIN_ACTION_STATE, type AdminActionState } from "@/lib/admin/action-state";
import { ORDER_STATUSES, orderStatusKey, type OrderStatusValue } from "@/lib/checkout/order-status";
import { AdminField } from "./admin-field";
import { AdminNotice } from "./admin-notice";
import { SubmitButton } from "./submit-button";

type OrderStatusFormProps = {
  orderId: string;
  orderNumber: string;
  displayNumber: string;
  status: OrderStatusValue;
};

/** The page's main work stands out from the other panels with a rose edge. */
const STATUS_PANEL_CLASSES = "panel flex flex-col gap-4 border-primary p-5 shadow-[0_0_0_1px_var(--primary)] lg:p-7";

function isStatus(value: string | undefined): value is OrderStatusValue {
  return ORDER_STATUSES.some((status) => status === value);
}

/**
 * Changes an order's status in two steps, the same with and without JavaScript
 * (specs/008-admin-panel FR-020, research R11; 029 research R8, board `AdminOrder`): choose the new
 * status and "Review change", then confirm. Cancel is a link back to this page, so nothing changes. Focus moves to the
 * confirmation heading, and to the result message afterwards.
 */
export function OrderStatusForm(props: OrderStatusFormProps) {
  // Cancel remounts the form, which clears the confirmation step (a link to the same page keeps
  // client state). Without JavaScript, Cancel is a plain link that reloads the page.
  const [resetKey, setResetKey] = useState(0);
  return <OrderStatusFormSteps key={resetKey} {...props} onCancel={() => setResetKey((key) => key + 1)} />;
}

function OrderStatusFormSteps({
  orderId,
  orderNumber,
  displayNumber,
  status,
  onCancel,
}: OrderStatusFormProps & { onCancel: () => void }) {
  const t = useTranslations("admin.orders");
  const tCommon = useTranslations("admin.common");
  const locale = useLocale();
  const headingId = useId();
  const statusId = useId();
  const notifyId = useId();
  const notifyHintId = useId();
  const [state, formAction] = useActionState<AdminActionState<OrderStatusActionData>, FormData>(
    changeOrderStatusAction,
    INITIAL_ADMIN_ACTION_STATE,
  );
  const { confirmHeadingRef, noticeRef } = useConfirmFocus(state);

  const statusName = (value: OrderStatusValue) => t(`status.${orderStatusKey(value)}`);
  const chosen = state.data?.newStatus;
  const current = state.data?.currentStatus;
  const hidden = (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="orderNumber" value={orderNumber} />
      <input type="hidden" name="expectedStatus" value={status} />
    </>
  );

  if (state.status === "confirm" && isStatus(chosen)) {
    return (
      <section
        aria-labelledby={headingId}
        data-slot="order-status-confirm"
        className={STATUS_PANEL_CLASSES}
      >
        <h2 id={headingId} ref={confirmHeadingRef} tabIndex={-1} className="text-[22px] leading-[1.2] text-ink [&:lang(ar)]:leading-[1.4]">
          {t("statusForm.confirmTitle")}
        </h2>
        <p className="text-foreground">
          {t.rich("statusForm.confirmBody", {
            orderNumber: displayNumber,
            number: (chunks) => (
              <bdi dir="ltr" className="tabular-nums">
                {chunks}
              </bdi>
            ),
            from: statusName(status),
            to: statusName(chosen),
          })}
        </p>
        {state.data?.stockNote ? (
          <p data-slot="order-status-stock-note" className="text-foreground">
            {state.data.stockNote === "stockNoRestock"
              ? t("statusForm.stockNoRestock", { from: statusName(status) })
              : t(`statusForm.${state.data.stockNote}`)}
          </p>
        ) : null}
        {state.data?.slotOverCapacity ? (
          <Alert variant="warning" data-slot="order-status-over-capacity">
            <AlertDescription>{t("statusForm.restoreOverCapacity", state.data.slotOverCapacity)}</AlertDescription>
          </Alert>
        ) : null}
        {state.data?.unpaidCardWarning ? (
          <Alert variant="warning" data-slot="order-status-unpaid-card">
            <AlertDescription>{t("statusForm.unpaidCardWarning")}</AlertDescription>
          </Alert>
        ) : null}
        {state.data?.couponRestore ? (
          <Alert variant="warning" data-slot="order-status-coupon-restore">
            <AlertDescription>
              {t.rich(`couponRestore.${state.data.couponRestore.reason}`, {
                code: () => <bdi dir="ltr">{state.data?.couponRestore?.code}</bdi>,
              })}
            </AlertDescription>
          </Alert>
        ) : null}
        {state.data?.restoreAsCashTotal ? (
          <Alert variant="warning" data-slot="order-status-restore-as-cash">
            <AlertDescription>{t("statusForm.restoreAsCashWarning", { total: state.data.restoreAsCashTotal })}</AlertDescription>
          </Alert>
        ) : null}
        <form action={formAction} className="flex flex-col gap-[10px] lg:flex-row lg:flex-wrap">
          {hidden}
          <input type="hidden" name="newStatus" value={chosen} />
          {/* A native checkbox, ticked for every change: unticked, it posts nothing, with or
              without JavaScript (specs/014-order-emails FR-005a, research R12). */}
          <div data-slot="order-status-notify" className="flex w-full items-start gap-3">
            <input
              id={notifyId}
              type="checkbox"
              name="notifyCustomer"
              value="1"
              defaultChecked
              aria-describedby={notifyHintId}
              className="mt-[2px] size-5 shrink-0 accent-primary"
            />
            <div className="flex flex-col gap-1 pb-2">
              <Label htmlFor={notifyId} className="relative text-[15px] after:absolute after:inset-x-0 after:-inset-y-3 after:content-['']">
                {t("statusForm.notifyCustomer")}
              </Label>
              <p id={notifyHintId} className="text-[13px] leading-[1.45] text-muted-foreground">
                {t("statusForm.notifyCustomerHint")}
              </p>
            </div>
          </div>
          <SubmitButton name="intent" value="confirm" pendingLabel={tCommon("confirming")}>
            {t("statusForm.confirm")}
          </SubmitButton>
          <Button asChild variant="outline">
            <Link
              href={`/admin/orders/${orderNumber}`}
              onClick={(event) => {
                event.preventDefault();
                onCancel();
              }}
            >
              {tCommon("cancel")}
            </Link>
          </Button>
        </form>
      </section>
    );
  }

  const others = ORDER_STATUSES.filter((value) => value !== status);
  const error = state.status === "invalid" ? state.fieldErrors?.newStatus : undefined;
  const notice = (() => {
    switch (state.status) {
      case "success":
        return {
          tone: "success" as const,
          text: `${t("statusForm.success", { status: statusName(isStatus(current) ? current : status) })} ${
            state.data?.emailed ? t("statusForm.emailed") : t("statusForm.notEmailed")
          }`,
        };
      case "stale":
        return { tone: "info" as const, text: t("statusForm.stale", { current: statusName(isStatus(current) ? current : status) }) };
      case "unchanged":
        return { tone: "info" as const, text: t("statusForm.unchanged") };
      case "deleted":
        return { tone: "error" as const, text: tCommon("notFound") };
      case "forbidden":
        return { tone: "error" as const, text: tCommon("forbidden") };
      case "error":
        return state.data?.stockShortProducts
          ? { tone: "error" as const, text: t("statusForm.stockShort", { products: state.data.stockShortProducts }) }
          : { tone: "error" as const, text: tCommon("genericError") };
      default:
        return null;
    }
  })();

  return (
    <section aria-labelledby={headingId} className={STATUS_PANEL_CLASSES}>
      <div>
        <h2 id={headingId} className="text-[22px] leading-[1.2] text-ink [&:lang(ar)]:leading-[1.4]">
          {t("statusForm.title")}
        </h2>
        <p className="mt-1 text-[13px] leading-[1.45] text-muted-foreground">{t("statusForm.lead")}</p>
      </div>
      {notice ? (
        <AdminNotice ref={noticeRef} tone={notice.tone}>
          {notice.text}
        </AdminNotice>
      ) : null}
      <form action={formAction} data-slot="order-status-form" className="flex flex-col gap-[10px] lg:flex-row lg:flex-wrap lg:items-end">
        {hidden}
        <AdminField
          id={statusId}
          label={t("statusForm.newStatus")}
          className="flex-1 lg:min-w-[200px]"
          error={error ? t("statusForm.chooseStatus") : null}
          errorId="order-status-error"
        >
          <Select
            key={status}
            id={statusId}
            name="newStatus"
            required
            defaultValue=""
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "order-status-error" : undefined}
          >
            <option value="">{t("statusForm.choose")}</option>
            {others.map((value) => (
              <option key={value} value={value}>
                {statusName(value)}
              </option>
            ))}
          </Select>
        </AdminField>
        <SubmitButton name="intent" value="review" pendingLabel={tCommon("confirming")} className="self-start lg:self-auto">
          {t("statusForm.submit")}
          <ArrowRightIcon aria-hidden="true" strokeWidth={1.5} className="size-[18px] rtl:-scale-x-100" />
        </SubmitButton>
      </form>
    </section>
  );
}
