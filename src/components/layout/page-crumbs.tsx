import { getTranslations } from "next-intl/server";
import { Fragment } from "react";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** One step of the path. The last one is the current page and has no `href`. */
export type PageCrumb = {
  href?: string;
  label: string;
  /** View transition types for this step's link (the product photo moving home). */
  transitionTypes?: string[];
};

type PageCrumbsProps = {
  crumbs: readonly PageCrumb[];
  /** The ground it sits on: the dark opening, or the paper of the product page. */
  tone?: "dark" | "paper";
  className?: string;
};

/**
 * The path of links above a page's title (the boards' `.crumb`): Shop / Bouquets / Tulip Carnival.
 * Each link's tap area is 44 px high without moving the text.
 */
export async function PageCrumbs({ crumbs, tone = "dark", className }: PageCrumbsProps) {
  const t = await getTranslations("nav");
  const paper = tone === "paper";
  return (
    <nav aria-label={t("breadcrumb")} data-slot="page-crumbs" className={className}>
      <ol
        className={cn(
          "flex flex-wrap items-center gap-2 text-[13px]",
          paper ? "text-muted-foreground" : "text-paper/70",
        )}
      >
        {crumbs.map((crumb, index) => (
          <Fragment key={`${crumb.label}-${index}`}>
            {/* The "/" between steps is drawn by CSS, so it is never read out. */}
            {index > 0 ? <li aria-hidden="true" role="presentation" className="before:content-['/']" /> : null}
            <li className="min-w-0 break-words">
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  transitionTypes={crumb.transitionTypes}
                  className={cn(
                    "relative no-underline transition-colors duration-150 after:absolute after:-inset-x-1 after:-inset-y-3 after:content-['']",
                    paper ? "hover:text-pomegranate" : "hover:text-paper",
                  )}
                >
                  {crumb.label}
                  <PendingLinkIndicator className="-bottom-1" />
                </Link>
              ) : (
                <span aria-current="page">{crumb.label}</span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
