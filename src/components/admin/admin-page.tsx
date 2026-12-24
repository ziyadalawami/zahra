import type { ReactNode } from "react";
import { OfflineNotice } from "@/components/connection/offline-notice";
import { readAdminCounts } from "@/lib/admin/admin-counts";
import type { AdminSection } from "@/lib/admin/admin-sections";
import { AdminFoot } from "./admin-foot";
import { AdminSideMenu } from "./admin-side-menu";
import { AdminTabs } from "./admin-tabs";
import { AdminTopBar } from "./admin-top-bar";

type AdminPageProps = {
  /** The section this page belongs to, marked in the menu. */
  section: AdminSection;
  /** The staff member's name, from the session `requireAdmin` returned. */
  userName: string;
  children: ReactNode;
};

/**
 * The admin frame round a page, in place of the shop's header and footer (specs/029-admin-pages
 * research R1, R4, FR-012, boards `.ad`). Each page renders it after `requireAdmin`, never the
 * layout, so the menu, its numbers and the name reach nobody else (FR-016). From 1024 px the side
 * menu stays in view and scrolls inside itself; below that there is a bar and a row of sections.
 */
export async function AdminPage({ section, userName, children }: AdminPageProps) {
  const counts = await readAdminCounts();
  return (
    <>
      <div className="sticky top-0 z-40">
        <OfflineNotice />
      </div>
      <div data-slot="admin-frame" className="flex flex-1 flex-col [--header-h:0px] lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
        <header className="lg:hidden">
          <AdminTopBar />
          <AdminTabs section={section} counts={counts} />
        </header>
        <aside className="hidden bg-pomegranate lg:block">
          <AdminSideMenu
            section={section}
            counts={counts}
            userName={userName}
            className="sticky top-[var(--offline-notice-height,0px)] h-[calc(100dvh-var(--offline-notice-height,0px))] overflow-y-auto"
          />
        </aside>
        <main id="main-content" className="min-w-0 flex-1 px-4 pt-7 pb-20 lg:px-12 lg:pt-10 lg:pb-24">
          {children}
        </main>
        <AdminFoot userName={userName} />
      </div>
    </>
  );
}
