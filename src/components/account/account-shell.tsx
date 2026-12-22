import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { CategoryNav } from "@/components/catalog/category-nav";
import { PageOpening } from "@/components/layout/page-opening";

/** The four account pages, in the account menu's order. */
export const ACCOUNT_PAGES = ["account", "orders", "wishlist", "reviews"] as const;
export type AccountPage = (typeof ACCOUNT_PAGES)[number];

type AccountShellProps = {
  current: AccountPage;
  /** Id of the `<h1>`. */
  id: string;
  title: string;
  /** One line under the heading. */
  body?: string;
  /** `data-slot` of that line (the wishlist count). */
  bodySlot?: string;
  children: ReactNode;
};

/**
 * The frame of My account, My orders, My wishlist and My reviews (redesign 2026-11-25; 024
 * "Page opening"): the dark `PageOpening` with the page's heading and line, then a row of links
 * between the four pages (under the band until their own redesign, differences D-06) (the shop's `CategoryNav` in its quiet look, so it scrolls the same), then the page's content on
 * the same edges as the header.
 */
export async function AccountShell({ current, id, title, body, bodySlot, children }: AccountShellProps) {
  const t = await getTranslations("accountMenu");
  return (
    <>
      <PageOpening id={id} title={title} lead={body} leadSlot={bodySlot} />
      <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-16 lg:pt-8 sm:px-6 sm:pb-24">
        <CategoryNav
          label={t("pagesLabel")}
          basePath=""
          categories={ACCOUNT_PAGES.map((slug) => ({ slug, name: t(slug) }))}
          currentSlug={current}
          look="quiet"
        />
        <div className="mt-10 sm:mt-12">{children}</div>
      </div>
    </>
  );
}
