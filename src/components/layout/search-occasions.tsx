import { getLocale, getTranslations } from "next-intl/server";
import { ChipLink } from "@/components/ui/chip";
import { localizeOccasion, type OccasionView } from "@/lib/catalog/localize";
import { getShopOccasions } from "@/lib/catalog/queries";
import { logSearchFailure } from "@/lib/search/log";

async function readOccasions(): Promise<OccasionView[]> {
  const locale = await getLocale();
  try {
    return (await getShopOccasions()).map((row) => localizeOccasion(row, locale));
  } catch (error) {
    logSearchFailure(error);
    return [];
  }
}

/**
 * "Shop by occasion" in the search panel (specs/026-shop-and-product FR-032, research R10). Part of
 * the header's HTML, so it shows at once and works without JavaScript; left out if the occasions
 * can't be read, so the header never takes a page down.
 */
export async function SearchOccasions() {
  const [t, occasions] = await Promise.all([getTranslations("search"), readOccasions()]);
  if (occasions.length === 0) return null;
  return (
    <section data-slot="search-occasions" aria-labelledby="search-occasions-label">
      <h2 id="search-occasions-label" className="label-text font-sans">
        {t("byOccasion")}
      </h2>
      <ul className="mt-[10px] flex flex-wrap gap-2">
        {occasions.map((occasion) => (
          <li key={occasion.slug}>
            <ChipLink href={`/occasions/${occasion.slug}`}>{occasion.name}</ChipLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
