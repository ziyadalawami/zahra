"use client";

import { useTranslations } from "next-intl";
import { useMemo, useSyncExternalStore } from "react";
import { ChipLink } from "@/components/ui/chip";
import {
  clearRecentSearches,
  parseRecentSearches,
  readRecentSearches,
  saveRecentSearch,
  subscribeRecentSearches,
} from "@/lib/search/recent-searches";

/**
 * The shopper's last searches, kept in this browser only, with a way to clear them
 * (specs/026-shop-and-product FR-031, research R11). Nothing shows when there are none.
 */
export function RecentSearches({ onCleared }: { onCleared: () => void }) {
  const t = useTranslations("search");
  const raw = useSyncExternalStore(subscribeRecentSearches, readRecentSearches, () => null);
  const searches = useMemo(() => parseRecentSearches(raw), [raw]);
  if (searches.length === 0) return null;

  return (
    <section data-slot="recent-searches" aria-labelledby="recent-searches-label" className="mb-8">
      <div className="flex items-center justify-between gap-4">
        <h2 id="recent-searches-label" className="label-text font-sans">
          {t("recent")}
        </h2>
        <button
          type="button"
          onClick={() => {
            clearRecentSearches();
            onCleared();
          }}
          className="text-link-inline cursor-pointer text-[13px]"
        >
          {t("clearRecent")}
        </button>
      </div>
      <ul className="mt-[10px] flex flex-wrap gap-2">
        {searches.map((search) => (
          <li key={search} className="max-w-full">
            <ChipLink href={{ pathname: "/shop", query: { q: search } }} onClick={() => saveRecentSearch(search)}>
              <bdi>{search}</bdi>
            </ChipLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
