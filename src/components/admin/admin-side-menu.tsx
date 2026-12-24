import { useTranslations } from "next-intl";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import type { AdminCounts } from "@/lib/admin/admin-counts";
import { ADMIN_SECTIONS, type AdminSection } from "@/lib/admin/admin-sections";
import { cn } from "@/lib/utils";
import { AdminBrand } from "./admin-brand";
import { AdminFootLinks } from "./admin-foot-links";
import { AdminNavCount } from "./admin-nav-count";

type AdminSideMenuProps = { section: AdminSection; counts: AdminCounts; userName: string; className?: string };

/** The admin menu from 1024 px (specs/029-admin-pages FR-013, boards `.ad-side`). */
export function AdminSideMenu({ section, counts, userName, className }: AdminSideMenuProps) {
  return (
    <div data-ground="dark" data-slot="admin-side-menu" className={cn("flex flex-col bg-pomegranate px-4 py-6", className)}>
      <div className="px-[10px] pb-[21px]">
        <AdminBrand size="menu" />
      </div>
      <AdminSideLinks section={section} counts={counts} />
      <div className="mt-auto flex flex-col gap-0 px-3 pt-8 text-sm text-paper/72">
        <div className="flex flex-col border-t border-paper/14 pt-5">
          <AdminFootLinks userName={userName} />
        </div>
      </div>
    </div>
  );
}

function AdminSideLinks({ section, counts }: { section: AdminSection; counts: AdminCounts }) {
  const t = useTranslations("admin.nav");
  return (
    <nav aria-label={t("label")} data-slot="admin-nav">
      <ul className="grid gap-[2px]">
        {ADMIN_SECTIONS.map(({ key, href, icon: Icon, ...rest }) => (
          <li key={key}>
            <Link
              href={href}
              aria-current={key === section ? "page" : undefined}
              className="relative flex h-11 items-center gap-3 rounded-md px-3 text-[15px] text-paper/78 no-underline transition-colors duration-150 hover:bg-paper/6 hover:text-paper aria-[current=page]:bg-gold/14 aria-[current=page]:text-gold"
            >
              <Icon aria-hidden="true" strokeWidth={1.25} className="size-[18px] shrink-0" />
              {t(key)}
              {"count" in rest ? <AdminNavCount kind={rest.count} count={counts[rest.count]} /> : null}
              <PendingLinkIndicator />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
