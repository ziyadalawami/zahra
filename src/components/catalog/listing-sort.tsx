"use client";

import { ChevronDownIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { useShopTransition } from "@/components/catalog/shop-results-shell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { getPathname, useRouter } from "@/i18n/navigation";
import { toQueryString, toSearchParams, type ShopQuery } from "@/lib/catalog/shop-query";
import { isShopSort, SHOP_SORTS, type ShopSort } from "@/lib/catalog/shop-sort";

type ListingSortProps = {
  query: ShopQuery;
  /** The listing path without the locale: `/shop`, `/shop/{category}` or `/occasions/{slug}`. */
  basePath: string;
  /** Prefix for element ids, unique per rendered control. */
  idPrefix: string;
};

/** Message keys are camelCase; the address uses the short values (research R6). */
const OPTION_KEYS: Record<ShopSort, "recommended" | "priceAsc" | "priceDesc" | "newest" | "popular"> = {
  recommended: "recommended",
  "price-asc": "priceAsc",
  "price-desc": "priceDesc",
  newest: "newest",
  popular: "popular",
};

/**
 * "Sort by" for the listing pages (specs/010-product-extras US1, FR-001 to FR-007, research R12).
 * A real GET form with a native select and the current search and filters as hidden fields, so
 * it works without JavaScript (the "Sort" button, shown only then, submits it). With JavaScript a
 * change navigates at once inside the shared shop transition; one made before the page is ready is
 * applied as soon as it is. Changing the
 * sort leaves out the page number, so the list starts at page 1 (FR-011).
 * On phones the label is for screen readers only, and the form never drops to a second line: a
 * longer choice would push the products down.
 */
export function ListingSort({ query, basePath, idPrefix }: ListingSortProps) {
  const t = useTranslations("listing.sort");
  const locale = useLocale();
  const router = useRouter();
  const startTransition = useShopTransition();
  const selectRef = useRef<HTMLSelectElement>(null);
  const selectId = `${idPrefix}-sort`;

  // Every current value except the sort, which the select itself sends.
  const hidden = [...toSearchParams(query).entries()].filter(([key]) => key !== "sort");

  function apply(value: string) {
    if (!isShopSort(value) || value === query.sort) return;
    startTransition(() => {
      router.push(`${basePath}${toQueryString({ ...query, sort: value })}`, { scroll: false });
    });
  }

  // A choice made while the page was still loading had nothing listening to it yet.
  const applyOnMount = useRef(apply);
  useEffect(() => {
    if (selectRef.current) applyOnMount.current(selectRef.current.value);
  }, []);

  return (
    <form
      action={getPathname({ locale, href: basePath })}
      method="get"
      data-slot="listing-sort"
      className="ms-auto flex min-w-0 grow basis-0 items-center justify-end gap-[10px] lg:grow-0 lg:basis-auto"
    >
      {hidden.map(([key, value], index) => (
        <input key={`${key}-${index}`} type="hidden" name={key} value={value} />
      ))}
      <Label htmlFor={selectId} className="label-text sr-only whitespace-nowrap text-muted-foreground lg:not-sr-only">
        {t("label")}
      </Label>
      <div className="relative min-w-0">
        <select
          key={toQueryString(query)}
          id={selectId}
          ref={selectRef}
          name="sort"
          defaultValue={query.sort}
          onChange={(event) => apply(event.target.value)}
          // Browsers that restore form values would bring back a sort the address no longer has.
          autoComplete="off"
          // The box fits the chosen option where the browser supports it.
          className="h-11 max-w-full cursor-pointer appearance-none truncate rounded-md border border-input bg-card ps-[14px] pe-9 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 [field-sizing:content] hover:border-ink pointer-coarse:text-base"
        >
          {SHOP_SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {t(`options.${OPTION_KEYS[sort]}`)}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          aria-hidden="true"
          strokeWidth={1.25}
          className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2"
        />
      </div>
      <Button type="submit" variant="outline" size="sm" className="hidden noscript:inline-flex">
        {t("apply")}
      </Button>
    </form>
  );
}
