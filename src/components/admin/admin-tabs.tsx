import { useTranslations } from "next-intl";
import { CategoryTabsScroll } from "@/components/catalog/category-tabs-scroll";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import type { AdminCounts } from "@/lib/admin/admin-counts";
import { ADMIN_SECTIONS, type AdminSection } from "@/lib/admin/admin-sections";
import { AdminNavCount } from "./admin-nav-count";

/**
 * The admin sections in one row below 1024 px (specs/029-admin-pages FR-013, boards `.ad-tabs`). The
 * row scrolls inside itself to the current section, as the account links do.
 */
export function AdminTabs({
  section,
  counts,
  listId = "admin-sections",
}: {
  section: AdminSection;
  counts: AdminCounts;
  listId?: string;
}) {
  const t = useTranslations("admin.nav");
  const tCommon = useTranslations("common");
  return (
    <nav
      aria-label={t("label")}
      data-slot="admin-nav"
      className="relative flex items-center border-b border-pomegranate/[.12] bg-card px-[14px] py-2 [&_.tabs-arrow-back]:[--tabs-ground:var(--card)] [&_.tabs-arrow-on]:[--tabs-ground:var(--card)]"
    >
      <ul id={listId} className="category-tabs flex min-w-0 flex-1 gap-[6px] p-[2px]">
        {ADMIN_SECTIONS.map(({ key, href, ...rest }) => (
          <li key={key}>
            <Link
              href={href}
              aria-current={key === section ? "page" : undefined}
              className="relative inline-flex h-10 items-center gap-2 rounded-md px-[14px] text-sm font-medium whitespace-nowrap text-muted-foreground no-underline transition-colors duration-150 after:absolute after:inset-x-0 after:-inset-y-[2px] after:content-[''] hover:bg-pomegranate/6 focus-visible:outline-offset-0 aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
            >
              {t(key)}
              {"count" in rest ? <AdminNavCount kind={rest.count} count={counts[rest.count]} /> : null}
              <PendingLinkIndicator />
            </Link>
          </li>
        ))}
      </ul>
      <CategoryTabsScroll listId={listId} previousLabel={tCommon("showPrevious")} nextLabel={tCommon("showMore")} />
    </nav>
  );
}
