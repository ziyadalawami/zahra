import { getTranslations } from "next-intl/server";
import { Fragment, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** One step of the path above the title. The last one is the current page and has no `href`. */
export type PageCrumb = { href?: string; label: string };

type PageOpeningProps = {
  /** Id of the `<h1>`, which names the section. */
  id: string;
  /** The page's one heading; an `<em>` in it is the accent word (gold on this ground). */
  title: ReactNode;
  /** One line of text under the title. */
  lead?: ReactNode;
  /** The path of links above the title (a category page: Shop / Bouquets). */
  crumbs?: readonly PageCrumb[];
  /** Under the lead, inside the band: a count, the privacy page's date. */
  children?: ReactNode;
  /** `data-slot` of the section. */
  slot?: string;
  /** `data-slot` of the lead. */
  leadSlot?: string;
};

/**
 * The dark opening of the shopping, cart, checkout, account and privacy pages (specs/024-brand-
 * foundation contracts/pieces.md "Page opening", kit `.op`, research R10): a pomegranate band
 * under the header with an optional path of links, the page's heading in paper with its accent
 * word in gold, and an optional lead. The words rise in once on load (`hero-enter`, the old opening's entrance; motion waits for the round after the redesign).
 * Rows that the boards draw inside the band (category tabs, checkout steps, account tabs) stay
 * under it until their own redesign (differences D-06).
 */
export async function PageOpening({ id, title, lead, crumbs, children, slot, leadSlot }: PageOpeningProps) {
  const t = await getTranslations("nav");
  return (
    <section data-slot={slot} data-ground="dark" aria-labelledby={id} className="bg-pomegranate text-paper">
      <div data-slot="page-opening" className="page-wrap hero-enter pt-7 pb-10 lg:pt-10 lg:pb-16">
        {crumbs && crumbs.length > 0 ? (
          <nav aria-label={t("breadcrumb")} data-slot="page-crumbs" className="mb-[18px]">
            <ol className="flex flex-wrap items-center gap-2 text-[13px] text-paper/70">
              {crumbs.map((crumb, index) => (
                <Fragment key={`${crumb.label}-${index}`}>
                  {/* The "/" between steps is drawn by CSS, so it is never read out. */}
                  {index > 0 ? <li aria-hidden="true" role="presentation" className="before:content-['/']" /> : null}
                  <li>
                    {crumb.href ? (
                      <Link
                        href={crumb.href}
                        className="relative no-underline transition-colors duration-150 after:absolute after:-inset-x-1 after:-inset-y-3 after:content-[''] hover:text-paper"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span aria-current="page">{crumb.label}</span>
                    )}
                  </li>
                </Fragment>
              ))}
            </ol>
          </nav>
        ) : null}
        <h1 id={id} className="type-h1 break-words text-paper">
          {title}
        </h1>
        {lead ? (
          <p data-slot={leadSlot} className={cn("type-lead mt-[14px] max-w-[560px] break-words text-paper/80")}>
            {lead}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
