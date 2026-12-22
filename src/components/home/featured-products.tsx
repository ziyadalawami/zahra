import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/layout/button-link";
import type { ProductCardView } from "@/lib/catalog/localize";
import { PickCard } from "./pick-card";
import { SectionHeading } from "./section-heading";

type FeaturedProductsProps = { products: readonly ProductCardView[] };

/**
 * "Our picks this week" on the home page (specs/005-shop-discovery FR-031; specs/025-home-and-story
 * FR-016, board `Final`): up to four products the store marks as featured, on the pomegranate
 * ground. On desktop the heading and the link to the shop stay in view while the picks, two by two,
 * scroll past beside them; below `lg` two picks fit a row, then four once there is room. Left out
 * entirely when nothing is featured.
 */
export async function FeaturedProducts({ products }: FeaturedProductsProps) {
  if (products.length === 0) return null;
  const t = await getTranslations("home.featured");

  return (
    <section
      data-slot="home-featured"
      data-ground="dark"
      aria-labelledby="home-featured-title"
      className="skip-offscreen bg-pomegranate text-paper [--section-height:890px]"
    >
      <div className="page-wrap py-[72px] lg:grid lg:grid-cols-[4fr_8fr] lg:items-start lg:gap-[72px] lg:py-[120px]">
        <div className="flex flex-col items-start gap-8 lg:sticky lg:top-[calc(6rem+var(--offline-notice-height,0px))]">
          <SectionHeading
            id="home-featured-title"
            title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
            body={t("body")}
          />
          <ButtonLink href="/shop" variant="outline" className="hidden lg:inline-flex">
            {t("viewAll")}
          </ButtonLink>
        </div>
        <ul className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(clamp(23%,(600px-100%)*999,47%),1fr))] gap-x-3 gap-y-7 lg:mt-0 lg:grid-cols-2 lg:gap-6">
          {products.map((product) => (
            <li key={product.slug} className="min-w-0">
              <PickCard product={product} />
            </li>
          ))}
        </ul>
        <ButtonLink href="/shop" variant="outline" className="fit-button mt-9 lg:hidden">
          {t("viewAll")}
        </ButtonLink>
      </div>
    </section>
  );
}
