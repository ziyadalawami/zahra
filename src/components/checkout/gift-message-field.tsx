"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { countCodePoints, GIFT_MESSAGE_MAX } from "@/lib/checkout/field-limits";
import { cn } from "@/lib/utils";
import { GiftEnvelope } from "./gift-envelope";
import { FieldError, type FieldState } from "./field-parts";

/** Screen readers hear the count only this close to the limit, so typing isn't interrupted. */
const ANNOUNCE_WITHIN = 20;

/**
 * The optional gift message, written on the card in its envelope (specs/007-checkout US4, FR-013a,
 * research R8; specs/027-cart-and-checkout research R11). The counter is always
 * visible and counts characters as the server does (code points, so an emoji is one). There is no
 * `maxLength`, which would count UTF-16 units; the server rejects longer text and keeps it.
 */
export function GiftMessageField({ field }: { field: FieldState }) {
  const t = useTranslations("checkout.gift");
  const [message, setMessage] = useState(field.defaultValue);
  const remaining = GIFT_MESSAGE_MAX - countCodePoints(message);
  const hintId = `${field.id}-hint`;
  const counterId = `${field.id}-counter`;
  const counterText = t("remaining", { count: Math.max(remaining, 0) });

  return (
    <div className="flex flex-col">
      <GiftEnvelope writable>
        <label htmlFor={field.id} className="sr-only">
          {t("label")}
        </label>
        {/* The field grows with its words: an unseen copy of them, in the same place, sets the height.
            (`field-sizing: content` doesn't work in every browser.) */}
        <div
          data-message={message}
          className="mt-[6px] grid grid-cols-[minmax(0,1fr)] font-display text-[19px] leading-[1.45] font-light *:[grid-area:1/1] after:invisible after:[grid-area:1/1] after:wrap-break-word after:whitespace-pre-wrap after:content-[attr(data-message)_'_']"
        >
          <textarea
            id={field.id}
            name="giftMessage"
            dir="auto"
            rows={4}
            placeholder={t("placeholder")}
            className="min-h-[104px] w-full resize-none bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
            defaultValue={field.defaultValue}
            onChange={(event) => setMessage(event.target.value)}
            aria-invalid={field.error ? true : undefined}
            aria-describedby={[hintId, counterId, field.error ? field.errorId : undefined].filter(Boolean).join(" ")}
          />
        </div>
      </GiftEnvelope>
      <div className="mt-[10px] flex flex-wrap items-start justify-between gap-x-4 gap-y-1 text-[13px]">
        <p id={hintId} className="text-muted-foreground">
          {t("hint")}
        </p>
        <p
          id={counterId}
          data-slot="gift-counter"
          className={cn("tabular-nums", remaining < 0 ? "font-medium text-destructive" : "text-muted-foreground")}
        >
          {counterText}
        </p>
      </div>
      <p data-slot="gift-counter-live" aria-live="polite" className="sr-only">
        {remaining <= ANNOUNCE_WITHIN ? counterText : ""}
      </p>
      <FieldError id={field.errorId} error={field.error} flush />
    </div>
  );
}
