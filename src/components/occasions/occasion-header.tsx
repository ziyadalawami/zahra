import { getTranslations } from "next-intl/server";
import { PageOpening } from "@/components/layout/page-opening";
import type { OccasionView } from "@/lib/catalog/localize";

type OccasionHeaderProps = {
  occasion: OccasionView;
};

/**
 * The top of an occasion page (specs/005-shop-discovery FR-006 as amended 2026-11-25; 024
 * "Page opening"): the dark `PageOpening`, with the path back to every occasion above the
 * occasion's name and description. The products follow straight away.
 */
export async function OccasionHeader({ occasion }: OccasionHeaderProps) {
  const t = await getTranslations("occasions");
  return (
    <PageOpening
      id="occasion-title"
      slot="occasion-header"
      crumbs={[{ href: "/occasions", label: t("title") }, { label: occasion.name }]}
      title={occasion.name}
      lead={occasion.description}
    />
  );
}
