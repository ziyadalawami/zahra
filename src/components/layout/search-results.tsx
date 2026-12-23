"use client";

import { ChevronRightIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { normalizeSearchText, type TextMatch } from "@/lib/catalog/search-text";
import { SEARCH_MIN_LENGTH } from "@/lib/catalog/shop-query";
import type { SearchAnswer } from "@/lib/search/search-products";
import { cn } from "@/lib/utils";
import { ButtonLink } from "./button-link";
import { PendingLinkIndicator } from "./pending-link-indicator";

/** How long to wait after the last letter before asking. */
const TYPING_MS = 200;
/** The board's dot between two facts; drawn, so it isn't read out. */
const DOT_BEFORE = "before:me-1 before:content-['·'/'']";

type Answer = { query: string; data: SearchAnswer | null };

type SearchResultsProps = {
  /** What is in the field, or "" while the panel is closed. */
  text: string;
  /** Called with the search when a product or "See all results" is opened. */
  onChoose: (query: string) => void;
};

/**
 * Products for what is being typed (specs/026-shop-and-product FR-030, FR-033, research R8). It
 * asks 200 ms after the last letter and drops the request before it, so an answer always belongs to
 * the text in the field; while the next one is on its way the last products stay, dimmed and out of
 * reach, so the panel doesn't jump. One status line says everything, and screen readers hear it.
 */
export function SearchResults({ text, onChoose }: SearchResultsProps) {
  const t = useTranslations("search");
  const tCatalog = useTranslations("catalog");
  const locale = useLocale();
  const query = text.trim();
  const isActive = normalizeSearchText(query).length >= SEARCH_MIN_LENGTH;
  const [answer, setAnswer] = useState<Answer | null>(null);

  useEffect(() => {
    if (!isActive) return;
    const controller = new AbortController();
    async function ask() {
      let data: SearchAnswer | null = null;
      try {
        const params = new URLSearchParams({ locale, q: query });
        const response = await fetch(`/api/search?${params}`, { signal: controller.signal });
        if (response.ok) data = (await response.json()) as SearchAnswer;
      } catch {
        // Offline or cut off: said in words below.
      }
      if (!controller.signal.aborted) setAnswer({ query, data });
    }
    const timer = window.setTimeout(() => void ask(), TYPING_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [isActive, query, locale]);

  const isCurrent = answer?.query === query;
  const data = isActive ? (answer?.data ?? null) : null;

  function statusText(): string {
    if (!isActive) return "";
    if (!isCurrent) return t("searching");
    if (!data) return t("failed");
    return data.total > 0 ? t("resultCount", { count: data.total }) : t("noMatch", { query });
  }

  return (
    <div data-slot="search-results" className={cn(isActive && "mb-8")}>
      <p role="status" className="label-text">
        {statusText()}
      </p>
      {data && data.total > 0 ? (
        <div
          inert={!isCurrent}
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a")) onChoose(query);
          }}
          className={cn("transition-opacity duration-150", !isCurrent && "opacity-55")}
        >
          <ul className="mt-1.5">
            {data.products.map((product) => (
              <li key={product.slug}>
                <Link
                  href={`/products/${product.slug}`}
                  className="group/result relative flex min-h-[72px] items-center gap-[14px] border-b border-pomegranate/10 py-2 no-underline"
                >
                  <span className="relative h-[55px] w-11 shrink-0 overflow-hidden rounded-[6px] bg-photo-ground">
                    <Image src={product.image.path} alt={""} fill sizes="44px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[17px] leading-snug font-light text-ink transition-colors duration-150 group-hover/result:text-primary">
                      <MarkedName name={product.name} match={product.match} />
                    </span>
                    <span className="label-text">
                      {product.categoryName} <bdi className={DOT_BEFORE}>{product.price}</bdi>{" "}
                      {product.inStock ? null : <span className={DOT_BEFORE}>{tCatalog("soldOut")}</span>}
                    </span>
                  </span>
                  <ChevronRightIcon aria-hidden="true" strokeWidth={1.25} className="size-[18px] shrink-0 rtl:-scale-x-100" />
                  <PendingLinkIndicator />
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink
            href={{ pathname: "/shop", query: { q: query } }}
            variant="outline"
            // The panel is a light one inside the dark header, so the button keeps its light look.
            className="mt-5 w-full in-data-[ground=dark]:border-pomegranate/[.22] in-data-[ground=dark]:text-ink in-data-[ground=dark]:hover:border-ink"
          >
            {t("seeAll")}
          </ButtonLink>
        </div>
      ) : null}
    </div>
  );
}

function MarkedName({ name, match }: { name: string; match: TextMatch | null }) {
  if (!match) return name;
  return (
    <>
      {name.slice(0, match.start)}
      <mark className="rounded-[3px] bg-secondary px-0.5 text-inherit">{name.slice(match.start, match.end)}</mark>
      {name.slice(match.end)}
    </>
  );
}
