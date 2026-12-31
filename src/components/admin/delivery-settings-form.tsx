"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef } from "react";
import { saveDeliverySettingsAction } from "@/app/[locale]/admin/delivery/actions";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { INITIAL_ADMIN_ACTION_STATE, type AdminActionState } from "@/lib/admin/action-state";
import {
  SLOT_CAPACITY_MAX,
  SLOT_TIME_MAX,
  SLOT_TIME_STEP,
  slotFieldName,
  type DeliverySettingsErrorKey,
  type DeliverySettingsFormValues,
} from "@/lib/admin/delivery-settings-input";
import { slotParam, type DeliverySlotKeyValue } from "@/lib/checkout/delivery-slots";
import { formatSlotTime } from "@/lib/locale-format";
import { AdminField } from "./admin-field";
import { AdminNotice } from "./admin-notice";
import { NumberStepper } from "./number-stepper";
import { SubmitButton } from "./submit-button";
import { UnitInput } from "./unit-input";

export type DeliverySettingsActionData = { values?: DeliverySettingsFormValues };
type State = AdminActionState<DeliverySettingsActionData>;

export type DeliverySettingsFormSlot = {
  key: DeliverySlotKeyValue;
  startMinute: number;
  endMinute: number;
  capacity: number;
  enabled: boolean;
};

const TIME_OPTIONS = Array.from({ length: SLOT_TIME_MAX / SLOT_TIME_STEP + 1 }, (_, index) => index * SLOT_TIME_STEP);
/**
 * The delivery settings (specs/012-delivery-slots-fee FR-016–FR-020, contracts/ui-delivery.md
 * "DeliverySettingsForm", 029 board `AdminDelivery`): one panel per slot with its times (half-hour selects), its orders per
 * day and whether it is offered, then the fee. One versioned save for everything, so a form
 * opened before someone else's save is refused. Works without JavaScript; after an error the
 * typed values come back.
 */
export function DeliverySettingsForm({
  slots,
  fee,
  currency,
  version,
}: {
  slots: DeliverySettingsFormSlot[];
  /** The fee as plain input text (`formatMinorForInput`). */
  fee: string;
  /** The store's currency, shown beside the fee. */
  currency: string;
  version: number;
}) {
  const t = useTranslations("admin.delivery");
  const tCommon = useTranslations("admin.common");
  const tErrors = useTranslations("admin.delivery.errors");
  const tSlots = useTranslations("delivery.slots");
  const locale = useLocale();
  const format = useFormatter();
  const [state, formAction, pending] = useActionState<State, FormData>(saveDeliverySettingsAction, INITIAL_ADMIN_ACTION_STATE);
  const noticeRef = useRef<HTMLDivElement>(null);
  const typed = state.data?.values;
  const fieldErrors = (state.fieldErrors ?? {}) as Record<string, DeliverySettingsErrorKey>;

  useEffect(() => {
    if (state.status === "idle") return;
    const first = Object.keys(fieldErrors)[0];
    if (state.status === "invalid" && first) document.getElementById(inputId(first))?.focus();
    else noticeRef.current?.focus();
    // Run once per answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.nonce]);

  const notice =
    state.status === "success"
      ? { tone: "success" as const, text: t("saved") }
      : state.status === "stale"
        ? { tone: "error" as const, text: t("stale") }
        : state.status === "invalid"
          ? { tone: "error" as const, text: tCommon("fixErrors") }
          : state.status === "forbidden"
            ? { tone: "error" as const, text: tCommon("forbidden") }
            : state.status === "error"
              ? { tone: "error" as const, text: tCommon("genericError") }
              : null;

  function textValue(name: string, initial: string): string {
    const value = typed?.[name];
    return typeof value === "string" ? value : initial;
  }

  function errorProps(name: string) {
    const error = fieldErrors[name];
    return {
      id: inputId(name),
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${inputId(name)}-error` : undefined,
    } as const;
  }

  function errorText(name: string): string | null {
    const error = fieldErrors[name];
    if (!error) return null;
    return error === "capacityRange" ? t("errors.capacityRange", { max: SLOT_CAPACITY_MAX }) : tErrors(error);
  }

  return (
    <form
      key={state.nonce ?? "initial"}
      action={formAction}
      inert={pending}
      noValidate
      data-slot="delivery-settings-form"
      className="flex min-w-0 flex-col gap-3"
    >
      <input type="hidden" name="locale" value={locale} />
      {/* The version the form was opened with: a save over a newer one is refused (FR-020). */}
      <input type="hidden" name="version" value={version} />
      {notice ? (
        <AdminNotice ref={noticeRef} tone={notice.tone}>
          {notice.text}
        </AdminNotice>
      ) : null}

      {slots.map((slot) => {
        const start = slotFieldName(slot.key, "start");
        const end = slotFieldName(slot.key, "end");
        const capacity = slotFieldName(slot.key, "capacity");
        const enabled = slotFieldName(slot.key, "enabled");
        const typedEnabled = typed?.[enabled];
        const headingId = `delivery-slot-${slot.key}`;
        return (
          <section
            key={slot.key}
            role="group"
            aria-labelledby={headingId}
            data-slot="delivery-slot-settings"
            data-key={slot.key}
            className="panel p-[18px]"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <h2 id={headingId} className="text-[21px] leading-[1.2] text-ink [&:lang(ar)]:leading-[1.4]">
                {tSlots(slotParam(slot.key))}
              </h2>
              <Switch name={enabled} defaultChecked={typeof typedEnabled === "boolean" ? typedEnabled : slot.enabled}>
                {t("offered")}
              </Switch>
            </div>
            <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-3 lg:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
              {([
                [start, "starts", slot.startMinute],
                [end, "ends", slot.endMinute],
              ] as const).map(([name, label, initial]) => (
                <AdminField key={name} id={inputId(name)} label={t(label)} error={errorText(name)}>
                  <Select name={name} defaultValue={textValue(name, String(initial))} {...errorProps(name)}>
                    {TIME_OPTIONS.map((minute) => (
                      <option key={minute} value={minute}>
                        {formatSlotTime(format, minute)}
                      </option>
                    ))}
                  </Select>
                </AdminField>
              ))}
              <AdminField id={inputId(capacity)} label={t("capacity")} error={errorText(capacity)} className="col-span-full lg:col-span-1">
                <NumberStepper
                  name={capacity}
                  defaultValue={textValue(capacity, String(slot.capacity))}
                  min={0}
                  max={SLOT_CAPACITY_MAX}
                  {...errorProps(capacity)}
                />
              </AdminField>
            </div>
          </section>
        );
      })}

      <div className="panel p-[18px]">
        <AdminField
          id={inputId("fee")}
          label={t("fee")}
          className="max-w-[320px]"
          hint={t("feeHint")}
          error={errorText("fee")}
        >
          <UnitInput
            name="fee"
            unit={currency}
            inputMode="decimal"
            defaultValue={textValue("fee", fee)}
            {...errorProps("fee")}
            aria-describedby={[`${inputId("fee")}-hint`, fieldErrors.fee ? `${inputId("fee")}-error` : null].filter(Boolean).join(" ")}
          />
        </AdminField>
      </div>

      <SubmitButton pendingLabel={tCommon("saving")} className="self-start">
        {t("save")}
      </SubmitButton>
    </form>
  );
}

function inputId(name: string): string {
  return `delivery-${name.replaceAll(".", "-")}`;
}
