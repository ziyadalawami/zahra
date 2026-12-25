import { ChevronRightIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import type { OccasionView } from "@/lib/catalog/localize";
import { softPlaceholder } from "@/lib/soft-placeholder";
import { OCCASION_PHOTOS } from "./occasion-photos";

/**
 * The other seven occasions under one occasion's products (specs/026-shop-and-product FR-020, board
 * `ShopOccasion`): a row each with a small photo, two columns from `lg`.
 */
export async function OtherOccasions({ occasions }: { occasions: readonly OccasionView[] }) {
  const t = await getTranslations("occasions");
  return (
    <section data-slot="other-occasions" aria-labelledby="other-occasions-title" className="bg-accent">
      <div className="page-wrap pt-16 pb-20">
        <h2 id="other-occasions-title" className="type-h2">
          {t.rich("others", { em: (chunks) => <em>{chunks}</em> })}
        </h2>
        <ul className="mt-7 lg:grid lg:grid-cols-2 lg:gap-x-12 [&>li:first-child>a]:border-t lg:[&>li:nth-child(2)>a]:border-t">
          {occasions.map((occasion) => (
            <li key={occasion.slug}>
              <Link
                href={`/occasions/${occasion.slug}`}
                className="group relative flex min-h-[88px] items-center gap-4 border-b border-pomegranate/[.14] py-2 no-underline transition-colors duration-200 hover:text-primary"
              >
                <span className="relative isolate h-[70px] w-14 shrink-0 overflow-hidden rounded-[6px] bg-photo-ground">
                  <Image
                    src={OCCASION_PHOTOS[occasion.slug]}
                    alt={""}
                    fill
                    sizes="56px"
                    placeholder={softPlaceholder(OCCASION_PHOTOS[occasion.slug])}
                    className="photo-zoom object-cover"
                  />
                </span>
                <span className="min-w-0 flex-1 font-display text-[22px] leading-[1.3] font-light break-words">
                  {occasion.name}
                </span>
                <ChevronRightIcon aria-hidden="true" strokeWidth={1.25} className="size-[18px] shrink-0 rtl:-scale-x-100" />
                <PendingLinkIndicator />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
