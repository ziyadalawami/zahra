import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminPage } from "@/components/admin/admin-page";
import { ProductForm } from "@/components/admin/product-form";
import { resolveLocale } from "@/i18n/resolve-locale";
import { requireAdmin } from "@/lib/admin/access";
import { EMPTY_PRODUCT_FORM } from "@/lib/admin/product-form-values";
import { listCategoryOptions, listOccasionOptions } from "@/lib/admin/product-store";
import { MAX_PRICE_MAJOR } from "@/lib/catalog/catalog-limits";
import { env } from "@/lib/env";
import { buildPageMetadata } from "@/lib/page-metadata";
import { formatCount } from "@/lib/locale-format";

type PageProps = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "admin.products" });
  return buildPageMetadata({
    title: t("newTitle"),
    description: t("newDescription"),
    href: "/admin/products/new",
    noIndex: true,
  });
}

/** Add a product (specs/008-admin-panel US4). */
export default async function AdminNewProductPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const session = await requireAdmin(locale, "/admin/products/new");
  const t = await getTranslations({ locale, namespace: "admin.products" });
  const format = await getFormatter();
  const [categories, occasions] = await Promise.all([listCategoryOptions(locale), listOccasionOptions(locale)]);

  return (
    <AdminPage section="products" userName={session.user.name}>
      <AdminHeading
        back={{ href: "/admin/products", label: t("backToList") }}
        title={t.rich("newHeading", { em: (chunks) => <em>{chunks}</em> })}
        line={t("newDescription")}
      />
      <ProductForm
        initial={EMPTY_PRODUCT_FORM}
        savedSlug=""
        imagePaths={{}}
        categories={categories}
        occasions={occasions}
        currency={env.STORE_CURRENCY}
        maxPrice={formatCount(format, MAX_PRICE_MAJOR)}
      />
    </AdminPage>
  );
}
