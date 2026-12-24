import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AdminCatalogList } from "@/components/admin/admin-catalog-list";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminPage } from "@/components/admin/admin-page";
import { resolveLocale } from "@/i18n/resolve-locale";
import { requireAdmin } from "@/lib/admin/access";
import { listAdminOccasions } from "@/lib/admin/catalog-text-store";
import { buildPageMetadata } from "@/lib/page-metadata";

type PageProps = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "admin.occasions" });
  return buildPageMetadata({ title: t("title"), description: t("description"), href: "/admin/occasions", noIndex: true });
}

/** The eight occasions with their product counts (specs/008-admin-panel US6-3, FR-016). */
export default async function AdminOccasionsPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const session = await requireAdmin(locale, "/admin/occasions");
  const t = await getTranslations({ locale, namespace: "admin.occasions" });
  return (
    <AdminPage section="occasions" userName={session.user.name}>
      <AdminHeading title={t("title")} line={t("description")} />
      <AdminCatalogList kind="occasions" rows={await listAdminOccasions()} />
    </AdminPage>
  );
}
