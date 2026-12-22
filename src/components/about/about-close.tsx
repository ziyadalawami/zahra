import { getTranslations } from "next-intl/server";
import { ArchMark } from "@/components/brand/arch-mark";
import { ButtonLink } from "@/components/layout/button-link";

/**
 * The About page's close (specs/025-home-and-story FR-023, board `StoryAbout`): the gold arch mark,
 * one line and the two ways into the shop, by bouquet or by occasion, on the pomegranate ground.
 */
export async function AboutClose() {
  const t = await getTranslations("about.close");
  return (
    <section
      data-slot="about-close"
      data-ground="dark"
      aria-labelledby="about-close-title"
      className="bg-pomegranate text-paper"
    >
      <div className="page-wrap flex flex-col items-center gap-4 pt-20 pb-[88px] text-center">
        <ArchMark height={40} className="text-gold" />
        <h2 id="about-close-title" className="type-h2 [&:lang(ar)]:leading-[1.3]">
          {t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
        </h2>
        <p className="type-lead max-w-[460px] text-paper/80">{t("body")}</p>
        <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:justify-center">
          <ButtonLink href="/shop" variant="paper">
            {t("shop")}
          </ButtonLink>
          <ButtonLink href="/occasions" variant="outline" arrow={false}>
            {t("occasions")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
