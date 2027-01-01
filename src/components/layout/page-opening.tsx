import type { ReactNode } from "react";
import { PageCrumbs, type PageCrumb } from "@/components/layout/page-crumbs";
import { cn } from "@/lib/utils";

export type { PageCrumb };

type PageOpeningProps = {
  /** Id of the `<h1>`, which names the section. */
  id: string;
  /** The page's one heading; an `<em>` in it is the accent word (gold on this ground). */
  title: ReactNode;
  /** The title's own size, where the board gives one. */
  titleClassName?: string;
  /** A small photo at the start of the title and what follows it (the reviews page). */
  beside?: ReactNode;
  /** The path of links stands beside that photo too, over the title (writing a review, 028 R11). */
  besideCrumbs?: boolean;
  /** One line of text under the title. */
  lead?: ReactNode;
  /** The path of links above the title (a category page: Shop / Bouquets). */
  crumbs?: readonly PageCrumb[];
  /**
   * Unseen stand-ins for the words of pages that share this opening. The words keep room for the
   * tallest, so the children stay in place from one page to the next (the shop's tabs).
   */
  room?: ReactNode;
  /** Over the title: the thanks for a payment (027). */
  above?: ReactNode;
  /** Under the lead, inside the band: the category tabs, a count, the privacy page's date. */
  children?: ReactNode;
  /** `data-slot` of the section. */
  slot?: string;
  /** `data-slot` of the lead. */
  leadSlot?: string;
  /** Beside the words on desktop and under them on phones: Contact's arched photo (025 R11). */
  media?: ReactNode;
  /**
   * Where the words sit beside the media on desktop: `end` lines them up with its foot, and `tag`
   * does too but gives the media only its own width (the order number, 027).
   */
  mediaAlign?: "center" | "end" | "tag";
  /** No room at the foot, for a page whose first photo starts inside the band (About, 025 R11). */
  flush?: boolean;
  /** The slower entrance of the pages that tell the store's story (About, Contact). */
  slow?: boolean;
};

/**
 * The dark opening of the shopping, cart, checkout, account and privacy pages (specs/024-brand-
 * foundation contracts/pieces.md "Page opening", kit `.op`, research R10): a pomegranate band
 * under the header with an optional path of links, the page's heading in paper with its accent
 * word in gold, and an optional lead. The words rise in once on load, in about 0.6 s
 * (`hero-enter-short`), or slower with `slow`.
 * The shop's category tabs sit inside the band as `children` (026), and so do the checkout
 * steps (027) and the links between the account pages (028).
 */
export function PageOpening({ id, title, titleClassName, beside, besideCrumbs = false, lead, crumbs, room, above, children, slot, leadSlot, media, mediaAlign = "center", flush = false, slow = false }: PageOpeningProps) {
  const path = crumbs && crumbs.length > 0 ? <PageCrumbs crumbs={crumbs} className={besideCrumbs ? "mb-[10px]" : "mb-[18px]"} /> : null;
  const titled = (
    <>
      {besideCrumbs ? path : null}
      <h1 id={id} className={cn("type-h1 break-words text-paper [&:lang(ar)]:leading-[1.3]", titleClassName)}>
        {title}
      </h1>
      {lead ? (
        <p data-slot={leadSlot} className="type-lead mt-[14px] max-w-[560px] break-words text-paper/80">
          {lead}
        </p>
      ) : null}
      {room ? null : children}
    </>
  );
  const words = (
    <>
      {besideCrumbs ? null : path}
      {above}
      {beside ? (
        <div className="flex items-center gap-5">
          {beside}
          <div className="min-w-0">{titled}</div>
        </div>
      ) : (
        titled
      )}
    </>
  );
  const frame = cn("page-wrap pt-7 lg:pt-10", flush ? "pb-0" : "pb-10 lg:pb-16");
  const entrance = cn("hero-enter", !slow && "hero-enter-short");
  const held = room ? (
    <>
      <div className="grid *:[grid-area:1/1]">
        <div className={cn("min-w-0", entrance)}>{words}</div>
        <div aria-hidden="true" className="invisible grid min-w-0 *:min-w-0 *:[grid-area:1/1]">
          {room}
        </div>
      </div>
      {children}
    </>
  ) : (
    words
  );
  return (
    <section data-slot={slot} data-ground="dark" aria-labelledby={id} className="bg-pomegranate text-paper">
      {media ? (
        <div
          data-slot="page-opening"
          className={cn(
            frame,
            "flex flex-col lg:grid",
            mediaAlign === "tag"
              ? "gap-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12"
              : "gap-8 lg:grid-cols-[7fr_5fr] lg:gap-[72px]",
            mediaAlign === "center" ? "lg:items-center" : "lg:items-end",
          )}
        >
          <div className={entrance}>{words}</div>
          {media}
        </div>
      ) : (
        <div data-slot="page-opening" className={cn(frame, !room && entrance)}>
          {held}
        </div>
      )}
    </section>
  );
}
