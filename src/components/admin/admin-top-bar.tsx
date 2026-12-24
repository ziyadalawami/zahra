import { LogOutIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import { AdminBrand } from "./admin-brand";

/** The admin pages' bar below 1024 px (specs/029-admin-pages R4, boards `.ad-top`). */
export function AdminTopBar() {
  const t = useTranslations("admin.frame");
  return (
    <div data-ground="dark" data-slot="admin-top-bar" className="flex h-[60px] items-center justify-between bg-pomegranate ps-4 pe-2">
      <AdminBrand size="bar" />
      <Link
        href="/"
        aria-label={t("backToStore")}
        className="relative grid size-11 place-items-center rounded-full text-paper transition-colors duration-150 hover:bg-paper/[.08]"
      >
        <LogOutIcon aria-hidden="true" strokeWidth={1.25} className="size-5 -scale-x-100 rtl:scale-x-100" />
        <PendingLinkIndicator />
      </Link>
    </div>
  );
}
