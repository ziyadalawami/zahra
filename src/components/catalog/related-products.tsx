import { useTranslations } from "next-intl";
import { ProductCard } from "@/components/catalog/product-card";
import { ProductGridList } from "@/components/catalog/product-grid-list";
import { ButtonLink } from "@/components/layout/button-link";
import type { CategoryView, ProductCardView } from "@/lib/catalog/localize";

type RelatedProductsProps = {
  products: readonly ProductCardView[];
  /** The open product's category, where "See all" leads. */
  category: CategoryView;
};

/**
 * "You may also like" under a product (specs/026-shop-and-product FR-026, board `ShopProduct`): up
 * to four of the shop's own cards on the dark ground. Left out when there is nothing to show.
 */
export function RelatedProducts({ products, category }: RelatedProductsProps) {
  const t = useTranslations("product.related");
  if (products.length === 0) return null;
  return (
    <section
      aria-labelledby="related-title"
      data-slot="related-products"
      data-ground="dark"
      className="skip-offscreen bg-pomegranate text-paper [--section-height:900px]"
    >
      <div className="page-wrap pt-[72px] pb-[88px]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <h2 id="related-title" className="type-h2">
            {t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
          </h2>
          <ButtonLink
            href={`/shop/${category.slug}`}
            variant="outline"
            size="sm"
            // A long category name takes a second line instead of leaving the screen.
            className="h-auto min-h-11 max-w-full py-2 text-start whitespace-normal"
          >
            {t("seeAll", { category: category.name })}
          </ButtonLink>
        </div>
        <ProductGridList>
          {products.map((product) => (
            <li key={product.slug} className="min-w-0">
              <ProductCard product={product} />
            </li>
          ))}
        </ProductGridList>
      </div>
    </section>
  );
}
