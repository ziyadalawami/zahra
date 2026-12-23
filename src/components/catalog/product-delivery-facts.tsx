import { BanknoteIcon, ClockIcon, TruckIcon, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SAME_DAY_LEAD_MINUTES } from "@/lib/checkout/delivery-slots";

type FactId = "slots" | "sameDay" | "payment";

const FACTS: readonly { id: FactId; icon: LucideIcon }[] = [
  { id: "slots", icon: ClockIcon },
  { id: "sameDay", icon: TruckIcon },
  { id: "payment", icon: BanknoteIcon },
];

/**
 * Three short lines under "Add to cart" on the product page (redesign 2026-11-25; 026, board `.facts`):
 * how delivery slots work, the same-day cut-off and the ways to pay. The hours come from the
 * delivery rules, so the page can't drift from checkout.
 */
export async function ProductDeliveryFacts() {
  const t = await getTranslations("product");
  return (
    <section aria-labelledby="product-delivery-heading" data-slot="product-delivery-facts" className="mt-6">
      <h2 id="product-delivery-heading" className="sr-only">
        {t("deliveryLabel")}
      </h2>
      <ul className="border-t border-border">
        {FACTS.map(({ id, icon: Icon }) => (
          <li
            key={id}
            className="flex items-start gap-[14px] border-b border-pomegranate/10 py-[14px] text-[15px] leading-[1.5] last:border-b-0"
          >
            <Icon aria-hidden="true" strokeWidth={1.25} className="size-[22px] shrink-0" />
            <span>{t(`delivery.${id}`, { hours: SAME_DAY_LEAD_MINUTES / 60 })}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
