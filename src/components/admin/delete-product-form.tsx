"use client";

import { Trash2Icon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useActionState, useId, useState } from "react";
import { useConfirmFocus } from "./use-confirm-focus";
import { deleteProductAction, type ProductActionData } from "@/app/[locale]/admin/products/actions";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { INITIAL_ADMIN_ACTION_STATE, type AdminActionState } from "@/lib/admin/action-state";
import { cn } from "@/lib/utils";
import { AdminNotice } from "./admin-notice";
import { ADMIN_PANEL_HEADING_CLASSES } from "./admin-panel";
import { SAVE_BAR_ROW } from "./save-bar";
import { SubmitButton } from "./submit-button";

type DeleteProductFormProps = { productId: string };

/**
 * Deletes a product in two steps, the same with and without JavaScript (specs/008-admin-panel
 * FR-014, research R10, R11). Its own form in the product page's `SaveBar`, never inside the product
 * form: the button, then the question with its note about carts and past orders in a full row above
 * the buttons (029 FR-030).
 */
export function DeleteProductForm(props: DeleteProductFormProps) {
  // Cancel remounts the form to clear the confirmation (a link to the same page keeps state).
  const [resetKey, setResetKey] = useState(0);
  return <DeleteProductSteps key={resetKey} {...props} onCancel={() => setResetKey((key) => key + 1)} />;
}

function DeleteProductSteps({ productId, onCancel }: DeleteProductFormProps & { onCancel: () => void }) {
  const t = useTranslations("admin.products.delete");
  const tCommon = useTranslations("admin.common");
  const tProducts = useTranslations("admin.products");
  const locale = useLocale();
  const headingId = useId();
  const [state, formAction] = useActionState<AdminActionState<ProductActionData>, FormData>(
    deleteProductAction,
    INITIAL_ADMIN_ACTION_STATE,
  );
  const { confirmHeadingRef, noticeRef } = useConfirmFocus(state);

  const hidden = (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="productId" value={productId} />
    </>
  );

  if (state.status === "confirm" && state.data?.productName) {
    return (
      <section
        aria-labelledby={headingId}
        data-slot="delete-product-confirm"
        className={cn(SAVE_BAR_ROW, "panel flex flex-col gap-4 border-destructive/50 p-5 lg:p-7")}
      >
        <h2 id={headingId} ref={confirmHeadingRef} tabIndex={-1} className={ADMIN_PANEL_HEADING_CLASSES}>
          {t("confirmTitle")}
        </h2>
        <p className="text-ink">{t("confirmBody", { name: state.data.productName })}</p>
        <p className="text-[15px] text-muted-foreground">{t("warning")}</p>
        <form action={formAction} className="flex flex-col gap-[10px] lg:flex-row lg:flex-wrap">
          {hidden}
          <SubmitButton name="intent" value="confirm" variant="destructive" pendingLabel={tCommon("confirming")}>
            {t("confirm")}
          </SubmitButton>
          <Button asChild variant="outline">
            <Link
              href={`/admin/products/${productId}`}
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

  const notice =
    state.status === "deleted"
      ? tProducts("gone")
      : state.status === "forbidden"
        ? tCommon("forbidden")
        : state.status === "error"
          ? tCommon("genericError")
          : null;

  return (
    <>
      {notice ? (
        <div className={SAVE_BAR_ROW}>
          <AdminNotice ref={noticeRef} tone="error">
            {notice}
          </AdminNotice>
        </div>
      ) : null}
      <form action={formAction} data-slot="delete-product" className="flex flex-col lg:me-auto">
        {hidden}
        <SubmitButton
          name="intent"
          value="review"
          variant="ghost"
          pendingLabel={tCommon("confirming")}
          className="text-secondary-foreground"
        >
          <Trash2Icon aria-hidden="true" strokeWidth={1.25} className="size-[18px]" />
          {t("submit")}
        </SubmitButton>
      </form>
    </>
  );
}
