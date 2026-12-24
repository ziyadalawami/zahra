import { useTranslations } from "next-intl";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { CategoryTabsScroll } from "@/components/catalog/category-tabs-scroll";
import { Link } from "@/i18n/navigation";
import type { CategoryView } from "@/lib/catalog/localize";

/** A tab's number: as drawn ("4"), and as heard after the tab's name (", 4 products"). */
export type TabCount = { value: string; heard: string };
export type CategoryTab = Pick<CategoryView, "slug" | "name"> & { count?: TabCount };

type CategoryNavProps = {
  /** Translated name of the navigation landmark. */
  label: string;
  /** Translated text of the "all products" choice; without it the row has no "all" tab. */
  allLabel?: string;
  /** The tabs' entries: the shop's categories, or the occasions. */
  categories: readonly CategoryTab[];
  /** The number beside "all". */
  allCount?: TabCount;
  /** Where the tabs lead: `{basePath}` for "all", `{basePath}/{slug}` for each entry. */
  basePath?: string;
  /** `null` when all products are showing. */
  currentSlug: string | null;
  /**
   * The current query string (`?occasion=…`, or empty), added to every link so switching
   * category keeps the search and the other filters (specs/005-shop-discovery research R9).
   */
  preserveQuery?: string;
  /** The list's id; each row on a page needs its own. */
  listId?: string;
};

// The shop's categories on the dark page opening (026, boards `.tabs`): light heading type over a thin
// line. The current link differs by shape as well as colour (FR-005): gold with a fine line under it
// (hover draws a faint one in from the reading start).
const LINK_CLASSES =
  "relative inline-flex min-h-11 items-center whitespace-nowrap py-3 font-display text-lg leading-[normal] font-light text-paper no-underline transition-colors duration-150 focus-visible:-outline-offset-2 lg:text-xl aria-[current=page]:text-gold after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-[scale,opacity] after:duration-200 after:ease-out hover:after:scale-x-100 hover:not-aria-[current=page]:after:opacity-35 aria-[current=page]:after:scale-x-100 rtl:after:origin-right";

function TabName({ name, count }: { name: string; count?: TabCount }) {
  return (
    <>
      {name}
      {count ? (
        <>
          <span aria-hidden="true" data-slot="tab-count" className="ms-[6px] font-sans text-xs font-normal opacity-70 tabular-nums">
            {count.value}
          </span>
          <span className="sr-only">{count.heard}</span>
        </>
      ) : null}
    </>
  );
}

/**
 * The category choices above a product grid (specs/004-product-catalog FR-005, FR-006): "all"
 * first when given, then the entries in their fixed order. Each is a real link with its own address. The row stays on one line; when
 * it is wider than its box it scrolls inside itself, with ‹ › arrows that move one link per click
 * (`CategoryTabsScroll`), so the page itself never scrolls sideways (FR-008). Choosing a link
 * keeps the scroll position (`scroll={false}`), so the row stays put and only the content changes.
 */
export function CategoryNav({
  label,
  allLabel,
  allCount,
  categories,
  basePath = "/shop",
  currentSlug,
  preserveQuery = "",
  listId = "category-tabs",
}: CategoryNavProps) {
  const t = useTranslations("common");
  return (
    <nav
      aria-label={label}
      data-slot="category-tabs"
      className="relative flex items-center border-b border-paper/[.16]"
    >
      <ul id={listId} className="category-tabs flex min-w-0 flex-1 gap-7 lg:gap-10">
        {allLabel ? (
          <li>
            <Link
              href={`${basePath}${preserveQuery}`}
              // Keep the reader where they are, like the sort and filters: only the results change.
              scroll={false}
              aria-current={currentSlug === null ? "page" : undefined}
              className={LINK_CLASSES}
            >
              <TabName name={allLabel} count={allCount} />
              <PendingLinkIndicator />
            </Link>
          </li>
        ) : null}
        {categories.map((category) => (
          <li key={category.slug}>
            <Link
              href={`${basePath}/${category.slug}${preserveQuery}`}
              // Keep the reader where they are, like the sort and filters: only the results change.
              scroll={false}
              aria-current={currentSlug === category.slug ? "page" : undefined}
              className={LINK_CLASSES}
            >
              <TabName name={category.name} count={category.count} />
              <PendingLinkIndicator />
            </Link>
          </li>
        ))}
      </ul>
      <CategoryTabsScroll listId={listId} previousLabel={t("showPrevious")} nextLabel={t("showMore")} />
    </nav>
  );
}
