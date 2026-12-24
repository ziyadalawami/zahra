"use client";

import { GlobeIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { LinkStem } from "@/components/brand/link-stem";
import { buttonVariants } from "@/components/ui/button";
import { getOtherLocale } from "@/i18n/locale-config";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useMenuPrefetch } from "./menu-prefetch";
import { PendingLinkIndicator } from "./pending-link-indicator";

type LanguageSwitchProps = {
  /**
   * `nav`: in the header, 16px (the board's "العربية"). `menu`: the outlined button at the phone
   * menu's foot. `row`: a plain row with a globe at the foot of the admin pages (specs/029-admin-pages R4).
   */
  tone?: "nav" | "menu" | "row";
  className?: string;
};

/**
 * The prerendered pages. Their HTML can't hold the query, so React would replace a link that reads
 * it with a new one while the page starts, and a press during that moment was lost. Nothing in
 * their address needs keeping, so they get the plain link from the start.
 */
const PRERENDERED_PAGE = /^\/(about|contact|privacy|style-guide|occasions|products\/[^/]+)?$/;

/**
 * The language switch (specs/024-brand-foundation contracts/pieces.md "Header"): one link, named
 * in the other language itself ("العربية" on English pages, "English" on Arabic ones) and set in
 * that language, in the header link style with its stem. It keeps the visitor on the equivalent
 * page (clarification Q4, FR-010); next-intl writes the remembered-language cookie on click
 * (FR-012).
 */
export function LanguageSwitch({ tone = "nav", className }: LanguageSwitchProps) {
  const pathname = usePathname();
  if (PRERENDERED_PAGE.test(pathname)) {
    return <SwitchLink tone={tone} className={className} query={undefined} />;
  }
  // The query (search and filters) is read in a child inside Suspense, which the build requires;
  // the fallback is the same link without it (specs/005-shop-discovery research R10).
  return (
    <Suspense fallback={<SwitchLink tone={tone} className={className} query={undefined} />}>
      <SwitchLinkWithQuery tone={tone} className={className} />
    </Suspense>
  );
}

function SwitchLinkWithQuery({ tone, className }: LanguageSwitchProps) {
  const searchParams = useSearchParams();
  const query: Record<string, string[]> = {};
  for (const key of new Set(searchParams.keys())) {
    query[key] = searchParams.getAll(key);
  }
  return <SwitchLink tone={tone} className={className} query={Object.keys(query).length > 0 ? query : undefined} />;
}

function SwitchLink({
  tone,
  className,
  query,
}: LanguageSwitchProps & { query: Record<string, string[]> | undefined }) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("languageSwitch");
  const prefetch = useMenuPrefetch();
  const otherLocale = getOtherLocale(locale);

  return (
    <Link
      prefetch={prefetch}
      href={query ? { pathname, query } : pathname}
      locale={otherLocale}
      hrefLang={otherLocale}
      data-slot="language-switch"
      data-tone={tone}
      className={cn(
        tone === "nav" && "link-z3 text-base",
        tone === "menu" && buttonVariants({ variant: "outline", size: "sm", className: "relative" }),
        tone === "row" && "relative",
        className,
      )}
    >
      {/* The name is hidden text ("Switch to Arabic"), read in the page's language; the visible
          word is the other language's own name, in that language. */}
      <span className="sr-only">{t("switchTo")}</span>
      {tone === "row" ? <GlobeIcon aria-hidden="true" strokeWidth={1.25} className="size-4" /> : null}
      <span aria-hidden="true" lang={otherLocale}>
        {t(`names.${otherLocale}`)}
      </span>
      {tone === "nav" ? <LinkStem /> : null}
      <PendingLinkIndicator />
    </Link>
  );
}
