import { XIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { formatStorePrice } from "@/lib/money";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import type { OccasionView } from "@/lib/catalog/localize";
import {
  EMPTY_QUERY,
  isActive,
  toQueryString,
  withoutColor,
  withoutOccasion,
  withoutPrice,
  withoutSearch,
  type ShopQuery,
} from "@/lib/catalog/shop-query";
import { majorToMinor } from "@/lib/money";

type ActiveFiltersProps = {
  query: ShopQuery;
  /** `/shop` or `/shop/{category}`: where "Clear all" leads. */
  basePath: string;
  occasions: readonly OccasionView[];
  currency: string;
};

type Chip = { key: string; label: string; href: string };

const CHIP_CLASSES =
  "relative inline-flex h-10 items-center gap-2 rounded-md border border-transparent bg-secondary px-[14px] text-sm text-ink no-underline transition-colors duration-150 after:absolute after:inset-x-0 after:-inset-y-[3px] after:content-[''] hover:border-primary";

/**
 * The shop's active choices (specs/005-shop-discovery FR-014, FR-024): a removable chip for each,
 * and "Clear all". Every chip is a link to the same page without that value, so it works without
 * JavaScript. The result count lives in `ListingSummary` (specs/010-product-extras).
 */
export async function ActiveFilters({ query, basePath, occasions, currency }: ActiveFiltersProps) {
  if (!isActive(query)) {
    return null;
  }
  const t = await getTranslations("filters");
  const tSearch = await getTranslations("search");
  const tColors = await getTranslations("catalog.colors");
  const format = await getFormatter();
  const hrefFor = (next: ShopQuery) => `${basePath}${toQueryString(next)}`;
  const price = (major: number) => formatStorePrice(format, majorToMinor(major, currency), currency);

  const chips: Chip[] = [];
  if (query.qDisplay) {
    chips.push({ key: "q", label: tSearch("chip", { query: query.qDisplay }), href: hrefFor(withoutSearch(query)) });
  }
  for (const slug of query.occasions) {
    const name = occasions.find((occasion) => occasion.slug === slug)?.name ?? slug;
    chips.push({ key: `occasion-${slug}`, label: name, href: hrefFor(withoutOccasion(query, slug)) });
  }
  for (const color of query.colors) {
    chips.push({ key: `color-${color}`, label: tColors(color), href: hrefFor(withoutColor(query, color)) });
  }
  if (query.minMajor !== null || query.maxMajor !== null) {
    const label =
      query.minMajor !== null && query.maxMajor !== null
        ? t("priceBetween", { min: price(query.minMajor), max: price(query.maxMajor) })
        : query.minMajor !== null
          ? t("priceFrom", { min: price(query.minMajor) })
          : t("priceUpTo", { max: price(query.maxMajor ?? 0) });
    chips.push({ key: "price", label, href: hrefFor(withoutPrice(query)) });
  }

  return (
    <div data-slot="active-filters" className="pt-5">
      <ul className="flex flex-wrap items-center gap-2">
        {chips.map((chip) => (
          <li key={chip.key}>
            <Link href={chip.href} aria-label={t("remove", { label: chip.label })} className={CHIP_CLASSES}>
              <span className="max-w-56 truncate">{chip.label}</span>
              <XIcon aria-hidden="true" strokeWidth={1.25} className="size-4" />
              <PendingLinkIndicator className="text-primary" />
            </Link>
          </li>
        ))}
        <li>
          <Link
            href={hrefFor({ ...EMPTY_QUERY, sort: query.sort })}
            data-slot="filters-clear"
            className="text-link-inline relative ms-[6px] inline-flex min-h-11 items-center text-sm"
          >
            {t("clearAll")}
            <PendingLinkIndicator />
          </Link>
        </li>
      </ul>
    </div>
  );
}
