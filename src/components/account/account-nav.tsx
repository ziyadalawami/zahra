import { HeartIcon, PackageIcon, StarIcon, UserRoundIcon, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CategoryTabsScroll } from "@/components/catalog/category-tabs-scroll";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";

const ICONS = {
  account: UserRoundIcon,
  orders: PackageIcon,
  wishlist: HeartIcon,
  reviews: StarIcon,
} as const satisfies Record<string, LucideIcon>;

export type AccountPage = keyof typeof ICONS;

/** The four account pages, in the account menu's order. */
const ACCOUNT_PAGES = ["account", "orders", "wishlist", "reviews"] as const satisfies readonly AccountPage[];

const LIST_ID = "account-pages";

/**
 * The links between the account pages, inside the dark opening (specs/028-account-auth-errors
 * research R2, boards `.qt`): an icon and a name each, the current one on paper. On a narrow screen
 * the row scrolls inside itself to the current link (`CategoryTabsScroll`). The links are drawn 40 px
 * high; the 2 px round the list bring the tap area to 44 px and leave room for the focus ring.
 */
export async function AccountNav({ current }: { current: AccountPage }) {
  const t = await getTranslations("accountMenu");
  const tCommon = await getTranslations("common");
  return (
    <nav aria-label={t("pagesLabel")} data-slot="account-nav" className="relative -mx-[2px] flex items-center">
      <ul id={LIST_ID} className="category-tabs flex min-w-0 flex-1 gap-[6px] p-[2px]">
        {ACCOUNT_PAGES.map((page) => {
          const Icon = ICONS[page];
          return (
            <li key={page}>
              <Link
                href={`/${page}`}
                // The row stays where it is; only the page under it changes.
                scroll={false}
                aria-current={page === current ? "page" : undefined}
                className="relative inline-flex h-10 items-center gap-2 rounded-md px-[14px] text-sm font-medium whitespace-nowrap text-paper/82 no-underline transition-colors duration-150 after:absolute after:inset-x-0 after:-inset-y-[2px] after:content-[''] hover:bg-paper/[.08] hover:text-paper focus-visible:outline-offset-0 aria-[current=page]:bg-paper aria-[current=page]:text-pomegranate"
              >
                <Icon aria-hidden="true" strokeWidth={1.25} className="size-[18px] shrink-0" />
                {t(page)}
                <PendingLinkIndicator />
              </Link>
            </li>
          );
        })}
      </ul>
      <CategoryTabsScroll listId={LIST_ID} previousLabel={tCommon("showPrevious")} nextLabel={tCommon("showMore")} />
    </nav>
  );
}
