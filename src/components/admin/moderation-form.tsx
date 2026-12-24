"use client";

import { CheckIcon } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { moderateReviewAction, type ModerationActionData } from "@/app/[locale]/admin/reviews/actions";
import { ChipRadio } from "@/components/ui/chip";
import { Select } from "@/components/ui/select";
import { INITIAL_ADMIN_ACTION_STATE, type AdminActionState } from "@/lib/admin/action-state";
import type { ReviewPhotoView } from "@/lib/reviews/localize-review";
import { allowedIntents, REJECT_REASONS, rejectReasonKey, type ReviewStatusValue } from "@/lib/reviews/review-status";
import { AdminField } from "./admin-field";
import { AdminNotice } from "./admin-notice";
import { AdminPanel } from "./admin-panel";
import { SubmitButton } from "./submit-button";

type ModerationFormProps = {
  reviewId: string;
  version: number;
  status: ReviewStatusValue;
  photos: readonly ReviewPhotoView[];
  /** The panels beside the decision, drawn by the page: product and words, the photos when there is
      nothing to decide about them, the reviewer, and the earlier decisions. */
  words: ReactNode;
  decidedPhotos: ReactNode;
  reviewer: ReactNode;
  history: ReactNode;
};

type State = AdminActionState<ModerationActionData>;

/**
 * The staff decision on one review (specs/017-product-reviews FR-011 to FR-014, research R10,
 * contracts/ui-reviews.md "ModerationForm"): an approve/reject choice per photo, a reason, and
 * only the buttons the current status allows. Native controls, so it works without JavaScript.
 * The version is sent back, so a decision made on an outdated view is refused.
 */
export function ModerationForm({
  reviewId,
  version,
  status,
  photos,
  words,
  decidedPhotos,
  reviewer,
  history,
}: ModerationFormProps) {
  const t = useTranslations("admin.reviews");
  const locale = useLocale();
  const [state, formAction] = useActionState<State, FormData>(moderateReviewAction, INITIAL_ADMIN_ACTION_STATE);
  const noticeRef = useRef<HTMLDivElement>(null);
  const intents = allowedIntents(status);
  const needsReason = intents.includes("reject") || intents.includes("takeDown");
  const decidesPhotos = photos.length > 0 && (intents.includes("publish") || intents.includes("updatePhotos"));

  useEffect(() => {
    if (state.nonce) noticeRef.current?.focus();
  }, [state.nonce]);

  const notice = state.data?.notice;
  const error = state.data?.error ?? (state.status === "forbidden" ? "unexpected" : undefined);

  return (
    <form
      key={`${state.nonce ?? "initial"}-${version}`}
      action={formAction}
      data-slot="moderation-form"
      className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-5"
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="reviewId" value={reviewId} />
      <input type="hidden" name="expectedVersion" value={version} />

      <div className="flex min-w-0 flex-col gap-4">
        {words}
        <AdminPanel id="review-photos" title={t("detail.photos")} line={decidesPhotos ? t("photoHint") : undefined} className="gap-[14px]">
          {decidesPhotos ? (
            <ul className="grid grid-cols-2 gap-3">
              {photos.map((photo, index) => {
                const preset = photo.state === "APPROVED" ? "approve" : photo.state === "REJECTED" ? "reject" : undefined;
                return (
                  <li key={photo.id} className="panel min-w-0 p-[10px]">
                    <a
                      href={photo.fullPath}
                      target="_blank"
                      rel="noopener"
                      className="relative block aspect-[4/5] overflow-hidden rounded-md bg-photo-ground"
                    >
                      <Image src={photo.thumbPath} alt={t("photoLegend", { number: index + 1 })} fill unoptimized className="object-cover" />
                    </a>
                    <fieldset data-slot="moderation-photo" className="mt-[10px]">
                      <legend className="label-text mb-[6px] text-muted-foreground">{t("photoLegend", { number: index + 1 })}</legend>
                      <div className="flex flex-wrap gap-2">
                        {(["approve", "reject"] as const).map((decision) => (
                          <ChipRadio
                            key={decision}
                            id={`photo-${photo.id}-${decision}`}
                            name={`photo[${photo.id}]`}
                            value={decision}
                            defaultChecked={status !== "PENDING" && preset === decision}
                          >
                            {decision === "approve" ? t("photoApprove") : t("photoReject")}
                          </ChipRadio>
                        ))}
                      </div>
                    </fieldset>
                  </li>
                );
              })}
            </ul>
          ) : (
            decidedPhotos
          )}
        </AdminPanel>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        {reviewer}
        <AdminPanel id="review-decision" title={t("detail.decision")} className="gap-[14px] border-primary ring-1 ring-primary">
          {notice ? (
            <AdminNotice ref={noticeRef} tone="success">
              {t(`notice.${notice}`)}
            </AdminNotice>
          ) : null}
          {error ? (
            <AdminNotice ref={noticeRef} tone="error">
              {t(`errors.${error}`)}
            </AdminNotice>
          ) : null}
          {needsReason ? (
            <AdminField id="moderation-reason" label={t("reasonLabel")}>
              <Select id="moderation-reason" name="reason" defaultValue="">
                <option value="">{t("reasonPlaceholder")}</option>
                {REJECT_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {t(`reason.${rejectReasonKey(reason)}`)}
                  </option>
                ))}
              </Select>
            </AdminField>
          ) : null}
          <div className="flex flex-col gap-2">
            {intents.map((intent) => (
              <SubmitButton
                key={intent}
                name="intent"
                value={intent}
                variant={intent === "reject" || intent === "takeDown" ? "outline" : "default"}
                pendingLabel={t("pending")}
                className="w-full"
              >
                {intent === "publish" ? <CheckIcon aria-hidden="true" strokeWidth={1.25} className="size-[18px]" /> : null}
                {t(intent)}
              </SubmitButton>
            ))}
          </div>
        </AdminPanel>
        {history}
      </div>
    </form>
  );
}
