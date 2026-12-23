import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/layout/button-link";
import { SAME_DAY_LEAD_MINUTES } from "@/lib/checkout/delivery-slots";

/**
 * The same-day delivery tile in the shop's grid (specs/026-shop-and-product FR-017, board `.promo`):
 * a pomegranate panel with the window's mullions behind the words, leading to About's delivery
 * times. `ProductGrid` places it after the sixth product, two columns wide.
 */
export async function SameDayTile() {
  const t = await getTranslations("shop.sameDay");
  return (
    <div
      data-slot="same-day-tile"
      data-ground="dark"
      className="relative flex h-full flex-col gap-4 overflow-hidden rounded-lg bg-pomegranate px-5 py-7 text-paper lg:justify-end lg:p-10"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-y-0 end-[28%] w-2 bg-mullion" />
        <div className="absolute inset-x-0 top-[34%] h-2 bg-mullion" />
      </div>
      <p className="label-text relative text-paper/[.72]">{t("label")}</p>
      <p className="relative max-w-[15ch] font-display text-[30px] leading-[1.12] font-light [&:lang(ar)]:leading-[1.3] [&:lang(en)]:tracking-[-0.025em]">
        {t.rich("title", {
          hours: SAME_DAY_LEAD_MINUTES / 60,
          em: (chunks) => <em>{chunks}</em>,
        })}
      </p>
      <ButtonLink href="/about#delivery-times" variant="paper" className="self-start">
        {t("link")}
      </ButtonLink>
    </div>
  );
}
