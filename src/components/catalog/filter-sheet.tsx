"use client";

import { ListFilterIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState, useSyncExternalStore, useTransition } from "react";
import { ShopFilters, type FilterOccasion } from "@/components/catalog/shop-filters";
import { useShopTransition } from "@/components/catalog/shop-results-shell";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useRouter } from "@/i18n/navigation";
import {
  countActive,
  countByOccasion,
  filterFacets,
  toQueryString,
  withoutFilters,
  type ProductFacets,
  type ShopQuery,
} from "@/lib/catalog/shop-query";
import { formatCount } from "@/lib/locale-format";

type FilterSheetProps = {
  query: ShopQuery;
  /** Every product of the page's category, unfiltered, for the live counts. */
  facets: readonly ProductFacets[];
  occasions: readonly FilterOccasion[];
  currency: string;
  basePath: string;
};

const FORM_ID = "filter-sheet-form";
const TRIGGER_CLASSES =
  "inline-flex h-11 cursor-pointer list-none items-center gap-2 rounded-md border border-pomegranate/[.22] bg-card px-[14px] text-sm whitespace-nowrap text-ink transition-colors duration-150 hover:border-ink [&::-webkit-details-marker]:hidden";

const subscribeNothing = () => () => {};

function TriggerContent({ label, count }: { label: string; count: number }) {
  const format = useFormatter();
  return (
    <>
      <ListFilterIcon aria-hidden="true" strokeWidth={1.25} className="size-[18px]" />
      <span>{label}</span>
      {count > 0 ? (
        <span
          data-slot="filters-count"
          className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs text-primary-foreground tabular-nums"
        >
          {formatCount(format, count)}
        </span>
      ) : null}
    </>
  );
}

/**
 * The "Filters" button and its sheet (specs/005-shop-discovery FR-026, FR-027; specs/026-shop-and-
 * product research R5, R6, board `ShopFilters`), the same on the shop and every category, at every
 * width. Choices in the sheet don't touch the page behind it: the footer button
 * shows how many products would match, and pressing it applies them. "Clear all" empties the
 * choices, still without applying. Closing any other way throws them away. Before JavaScript runs
 * the button is a native disclosure that shows the form in the page.
 */
export function FilterSheet({ query, facets, occasions, currency, basePath }: FilterSheetProps) {
  const t = useTranslations("filters");
  const router = useRouter();
  const shared = useShopTransition();
  const [, startLocalTransition] = useTransition();
  const startTransition = shared?.startShopTransition ?? startLocalTransition;
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ShopQuery>(query);
  /** Goes up with each "Clear all", so the form starts again from the emptied draft. */
  const [clears, setClears] = useState(0);
  const activeCount = countActive(query);
  const label = t("open");

  if (!hydrated) {
    return (
      <details data-slot="filter-sheet" className="soft-details group open:basis-full">
        <summary className={TRIGGER_CLASSES}>
          <TriggerContent label={label} count={activeCount} />
        </summary>
        <div className="soft-details-body panel mt-4 p-4">
          <ShopFilters
            query={query}
            occasions={occasions}
            occasionCounts={countByOccasion(facets, query, currency)}
            currency={currency}
            basePath={basePath}
            idPrefix="inline"
          />
        </div>
      </details>
    );
  }

  const matchCount = filterFacets(facets, draft, currency).length;

  function handleOpenChange(next: boolean) {
    // Opening starts from what the page shows; closing without applying discards the draft.
    setDraft(query);
    setClears(0);
    setOpen(next);
  }

  function clear() {
    setDraft(withoutFilters(query));
    setClears((count) => count + 1);
  }

  function apply(next: ShopQuery) {
    setOpen(false);
    startTransition(() => {
      router.push(`${basePath}${toQueryString(next)}`, { scroll: false });
    });
  }

  return (
    <div data-slot="filter-sheet">
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetTrigger className={TRIGGER_CLASSES}>
          <TriggerContent label={label} count={activeCount} />
        </SheetTrigger>
        <SheetContent side="responsive" closeLabel={t("close")} aria-describedby={undefined}>
          <SheetHeader className="flex min-h-[61px] items-center py-2 ps-4 pe-14">
            <SheetTitle className="text-[26px]">{t("title")}</SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-6">
            <ShopFilters
              key={clears}
              query={clears > 0 ? withoutFilters(query) : query}
              occasions={occasions}
              occasionCounts={countByOccasion(facets, draft, currency)}
              currency={currency}
              basePath={basePath}
              idPrefix="sheet"
              formId={FORM_ID}
              onDraftChange={setDraft}
              onApply={apply}
            />
          </div>
          <SheetFooter className="grid grid-cols-[auto_1fr] gap-3 px-4 pt-[14px] pb-[22px]">
            <Button type="button" variant="outline" onClick={clear}>
              {t("clearAll")}
            </Button>
            <Button type="submit" form={FORM_ID} data-slot="filters-show" className="min-w-0 px-4">
              {t("showCount", { count: matchCount })}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
