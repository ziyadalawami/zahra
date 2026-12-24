import { PencilIcon } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { OCCASION_PHOTOS } from "@/components/occasions/occasion-photos";
import { buttonVariants } from "@/components/ui/button";
import type { AdminCategoryRow, AdminOccasionRow } from "@/lib/admin/catalog-text-store";
import { localizeOccasion } from "@/lib/catalog/localize";
import { isOccasionSlug } from "@/lib/catalog/occasions";
import { cn } from "@/lib/utils";
import { AdminCard } from "./admin-card";

type AdminCatalogListProps =
  | { kind: "categories"; rows: readonly AdminCategoryRow[] }
  | { kind: "occasions"; rows: readonly AdminOccasionRow[] };

/**
 * The categories or occasions as cards that open their text (specs/008-admin-panel FR-016, US6-1,
 * US6-3; 029 research R11, boards `AdminCategories`, `AdminOccasions`): a photo, both names, and a
 * category's number of products or an occasion's line. There is no add, delete or reorder: the lists
 * are fixed.
 */
export async function AdminCatalogList(props: AdminCatalogListProps) {
  const t = await getTranslations(`admin.${props.kind}`);
  const tCategories = await getTranslations("admin.categories");
  const tOccasions = await getTranslations("admin.occasions");
  const tCommon = await getTranslations("admin.common");
  const locale = await getLocale();
  const items =
    props.kind === "categories"
      ? props.rows.map((row) => ({
          ...row,
          image: row.photo,
          line: tCategories("productCount", { count: row.productCount }),
          action: tCommon("edit"),
        }))
      : props.rows.map((row) => ({
          ...row,
          image: isOccasionSlug(row.slug) ? OCCASION_PHOTOS[row.slug] : null,
          line: localizeOccasion(row, locale).description,
          action: tOccasions("edit"),
        }));

  return (
    <ul aria-label={t("listLabel")} data-slot="admin-catalog-list" className="grid grid-cols-1 gap-2 lg:grid-cols-2 lg:gap-4">
      {items.map((item) => (
        <li key={item.id} data-slot="admin-catalog-row" data-slug={item.slug} className="min-w-0">
          <AdminCard href={`/admin/${props.kind}/${item.id}`} className="flex h-full flex-wrap items-center gap-3 p-[14px] lg:flex-nowrap lg:gap-4">
            <CatalogPhoto image={item.image} arch={props.kind === "occasions"} />
            <span className="min-w-[104px] flex-1">
              <span
                lang="en"
                className={cn("block font-display leading-[1.2] font-light tracking-[-0.025em] break-words hyphens-auto", props.kind === "categories" ? "text-[22px]" : "text-[21px]")}
              >
                <bdi>{item.nameEn}</bdi>
              </span>
              <span lang="ar" className="block break-words text-muted-foreground">
                <bdi>{item.nameAr}</bdi>
              </span>
              <span className={cn("label-text mt-1 block text-muted-foreground", props.kind === "occasions" && "truncate")}>{item.line}</span>
            </span>
            <span className={cn(buttonVariants({ variant: "outline", size: "sm" }), "shrink-0 px-3 lg:px-[18px]")}>
              <PencilIcon aria-hidden="true" strokeWidth={1.25} className="size-4" />
              {item.action}
            </span>
          </AdminCard>
        </li>
      ))}
    </ul>
  );
}

/** 72 by 90 px, with an occasion's arched top. A category without products keeps the empty ground. */
function CatalogPhoto({ image, arch }: { image: string | StaticImageData | null; arch: boolean }) {
  return (
    <span
      data-slot="catalog-photo"
      className={cn("relative h-[90px] w-[72px] shrink-0 overflow-hidden bg-photo-ground", arch ? "rounded-t-[36px] rounded-b-[6px]" : "rounded-lg")}
    >
      {image ? <Image src={image} alt={""} fill sizes="72px" className="object-cover" /> : null}
    </span>
  );
}
