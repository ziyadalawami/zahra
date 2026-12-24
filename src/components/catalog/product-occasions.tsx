import { useTranslations } from "next-intl";
import { ChipLink } from "@/components/ui/chip";
import type { ProductDetailView } from "@/lib/catalog/localize";

/** The occasions a product suits, as links (026 FR-024, board `ShopProduct`); nothing when it has none. */
export function ProductOccasions({ occasions }: { occasions: ProductDetailView["occasions"] }) {
  const t = useTranslations("product");
  if (occasions.length === 0) return null;
  return (
    <section aria-labelledby="product-occasions-title" data-slot="product-occasions" className="mt-6">
      <h2 id="product-occasions-title" className="label-text mb-3 text-ink">
        {t("occasions")}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {occasions.map((occasion) => (
          <li key={occasion.slug} className="min-w-0">
            <ChipLink href={`/occasions/${occasion.slug}`}>{occasion.name}</ChipLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
