import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/layout/button-link";

/**
 * The end of the occasions page (specs/026-shop-and-product FR-019, board `ShopOccasions`): the way
 * to the whole shop for flowers without an occasion.
 */
export async function OccasionsClose() {
  const t = await getTranslations("occasions");
  return (
    <section
      data-slot="occasions-close"
      aria-labelledby="occasions-close-title"
      className="page-wrap flex flex-col items-center gap-[18px] pt-[72px] pb-[88px] text-center"
    >
      <h2 id="occasions-close-title" className="type-h2">
        {t.rich("close.title", { em: (chunks) => <em>{chunks}</em> })}
      </h2>
      <p className="type-lead max-w-[460px] text-muted-foreground">{t("close.body")}</p>
      <ButtonLink href="/shop" className="mt-[6px]">
        {t("backToShop")}
      </ButtonLink>
    </section>
  );
}
