"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef } from "react";
import { ButtonLink } from "@/components/layout/button-link";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { INITIAL_ADMIN_ACTION_STATE, type AdminActionState } from "@/lib/admin/action-state";
import type { CatalogTextField, CatalogTextValues } from "@/lib/admin/catalog-text-input";
import { CATEGORY_NAME_MAX, OCCASION_DESCRIPTION_MAX, OCCASION_NAME_MAX } from "@/lib/catalog/catalog-limits";
import { AdminField } from "./admin-field";
import { AdminNotice } from "./admin-notice";
import { SaveBar } from "./save-bar";
import { SubmitButton } from "./submit-button";

export type CatalogTextActionData = { values?: CatalogTextValues };
type State = AdminActionState<CatalogTextActionData>;

type CatalogTextFormProps = {
  kind: "category" | "occasion";
  /** `saveCategoryAction` or `saveOccasionAction`, passed straight in (never bound). */
  action: (previous: State, formData: FormData) => Promise<State>;
  id: string;
  slug: string;
  initial: CatalogTextValues;
};

/**
 * Edits a category's names or an occasion's names and descriptions (specs/008-admin-panel
 * FR-016, FR-017, US6). The slug is shown but can't be changed.
 */
export function CatalogTextForm({ kind, action, id, slug, initial }: CatalogTextFormProps) {
  const t = useTranslations("admin.catalogText");
  const tErrors = useTranslations("admin.errors");
  const tCommon = useTranslations("admin.common");
  const tKind = useTranslations(kind === "category" ? "admin.categories" : "admin.occasions");
  const locale = useLocale();
  const [state, formAction] = useActionState<State, FormData>(action, INITIAL_ADMIN_ACTION_STATE);
  const noticeRef = useRef<HTMLDivElement>(null);
  const fields: CatalogTextField[] =
    kind === "occasion" ? ["nameEn", "nameAr", "descriptionEn", "descriptionAr"] : ["nameEn", "nameAr"];
  const values = { ...initial, ...state.data?.values };
  const fieldErrors = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.status === "idle") return;
    const first = fields.find((field) => fieldErrors[field]);
    if (state.status === "invalid" && first) document.getElementById(`catalog-${first}`)?.focus();
    else noticeRef.current?.focus();
    // Run once per answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.nonce]);

  const maxFor = (field: CatalogTextField) =>
    field.startsWith("description") ? OCCASION_DESCRIPTION_MAX : kind === "category" ? CATEGORY_NAME_MAX : OCCASION_NAME_MAX;

  const notice =
    state.status === "success"
      ? { tone: "success" as const, text: tKind("saved") }
      : state.status === "invalid"
        ? { tone: "error" as const, text: tCommon("fixErrors") }
        : state.status === "forbidden"
          ? { tone: "error" as const, text: tCommon("forbidden") }
          : state.status === "error"
            ? { tone: "error" as const, text: tCommon("genericError") }
            : null;

  return (
    <form
      key={state.nonce ?? "initial"}
      action={formAction}
      noValidate
      data-slot="catalog-text-form"
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name={kind === "category" ? "categoryId" : "occasionId"} value={id} />
      {notice ? (
        <AdminNotice ref={noticeRef} tone={notice.tone}>
          {notice.text}
        </AdminNotice>
      ) : null}
      <div className="panel flex flex-col gap-[18px] p-5 lg:p-7">
      <dl className="flex flex-col gap-1">
        <dt className="text-sm font-medium text-ink">{tKind("slugReadOnly")}</dt>
        <dd dir="ltr" className="self-start text-[15px] text-muted-foreground" data-slot="catalog-slug">
          {slug}
        </dd>
      </dl>
      <div className="grid grid-cols-1 gap-[18px] lg:grid-cols-2 lg:gap-5">
        {fields.map((field) => {
          const lang = field.endsWith("Ar") ? "ar" : "en";
          const inputId = `catalog-${field}`;
          const error = fieldErrors[field];
          const errorText = error ? tErrors(error === "required" || error === "tooLong" || error === "religiousOccasion" ? error : "invalid") : null;
          const props = {
            id: inputId,
            name: field,
            lang,
            dir: lang === "ar" ? "rtl" : "ltr",
            defaultValue: values[field] ?? "",
            maxLength: maxFor(field) * 2,
            "aria-invalid": error ? true : undefined,
            "aria-describedby": [`${inputId}-hint`, error ? `${inputId}-error` : null].filter(Boolean).join(" "),
          } as const;
          return (
            <AdminField
              key={field}
              id={inputId}
              label={t(field)}
              hint={t("hint", { max: maxFor(field) })}
              hintId={`${inputId}-hint`}
              error={errorText}
              errorId={`${inputId}-error`}
            >
              {field.startsWith("description") ? <Textarea rows={4} {...props} /> : <Input {...props} />}
            </AdminField>
          );
        })}
      </div>
      </div>
      <SaveBar>
        <ButtonLink href={kind === "category" ? "/admin/categories" : "/admin/occasions"} variant="outline" arrow={false}>
          {tCommon("cancel")}
        </ButtonLink>
        <SubmitButton pendingLabel={tCommon("saving")}>{t("save")}</SubmitButton>
      </SaveBar>
    </form>
  );
}
