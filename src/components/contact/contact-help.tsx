import { ChevronDownIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SectionHeading } from "@/components/home/section-heading";
import { ButtonLink } from "@/components/layout/button-link";
import { MAX_DELIVERY_DAYS_AHEAD } from "@/lib/checkout/delivery-date";
import { SAME_DAY_LEAD_MINUTES } from "@/lib/checkout/delivery-slots";
import { PAYMENT_WINDOW_MINUTES } from "@/lib/payments/payment-rules";

type QuestionId = "track" | "cancel" | "delivery" | "payment" | "gift";

const QUESTIONS: readonly QuestionId[] = ["track", "cancel", "delivery", "payment", "gift"];

/**
 * "Quick answers" on the Contact page (redesign 2026-11-25; specs/025-home-and-story FR-032, board
 * `StoryContact`): the questions customers ask most, each a native `<details>` that opens in place
 * (no JavaScript needed), the first one open. The figures come from the store's own rules, so they
 * can't drift from checkout. The heading and the way to My orders sit beside the list from `lg` up.
 */
export async function ContactHelp() {
  const t = await getTranslations("contact.help");
  const values = {
    days: MAX_DELIVERY_DAYS_AHEAD,
    hours: SAME_DAY_LEAD_MINUTES / 60,
    minutes: PAYMENT_WINDOW_MINUTES,
  };

  return (
    <section data-slot="contact-help" aria-labelledby="contact-help-title" className="bg-accent">
      <div className="page-wrap pt-[72px] pb-[88px] lg:grid lg:grid-cols-[4fr_8fr] lg:items-start lg:gap-[72px]">
        <div>
          <SectionHeading
            id="contact-help-title"
            size="story"
            title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
            body={t("body")}
          />
          <ButtonLink href="/orders" className="mt-6">
            {t("myOrders")}
          </ButtonLink>
        </div>

        <div className="mt-8">
          {QUESTIONS.map((id, index) => (
            <details key={id} open={index === 0} className="soft-details group border-b border-border">
              <summary className="flex min-h-[72px] list-none items-center justify-between gap-4 text-start transition-colors duration-200 hover:text-primary lg:min-h-[84px] [&::-webkit-details-marker]:hidden">
                <h3 className="py-3 text-xl leading-[1.3] lg:text-2xl">{t(`items.${id}.question`)}</h3>
                <ChevronDownIcon
                  aria-hidden="true"
                  strokeWidth={1.25}
                  className="size-5 shrink-0 transition-[rotate] duration-200 ease-(--ease-out) group-open:rotate-180"
                />
              </summary>
              <p className="soft-details-body max-w-[62ch] pb-[22px] text-base text-muted-foreground">
                {t(`items.${id}.answer`, values)}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
