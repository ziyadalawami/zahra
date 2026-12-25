"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";

/**
 * The shop's header, main area and footer round a page (specs/029-admin-pages research R1). The
 * admin pages bring their own frame and `<main>`, so there it renders the page alone. The segment is
 * known on the server, so nothing flashes, and the header and footer still come from the server.
 * The home page has none; `data-home` gives its footer the rounded top (030, globals.css "Footer").
 */
export function ShopChrome({ header, footer, children }: { header: ReactNode; footer: ReactNode; children: ReactNode }) {
  const segment = useSelectedLayoutSegment();
  if (segment === "admin") return children;
  return (
    <>
      {header}
      <main id="main-content" data-home={segment === null || undefined} className="flex-1">
        {children}
      </main>
      {footer}
    </>
  );
}
