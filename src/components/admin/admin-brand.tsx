import { useTranslations } from "next-intl";
import { ArchMark } from "@/components/brand/arch-mark";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** The arch at rest, the store's name and "Admin", leading to the dashboard (boards `.brand`, `.tag`). */
export function AdminBrand({ size }: { size: "bar" | "menu" }) {
  const t = useTranslations();
  const menu = size === "menu";
  return (
    <Link href="/admin" className={cn("relative flex min-h-11 w-fit items-center text-paper no-underline", menu ? "gap-[10px]" : "gap-2")}>
      <ArchMark open={0} height={menu ? 30 : 24} className="text-gold" />
      <span className={cn("font-display leading-none font-light", menu ? "text-[22px]" : "text-[19px]")}>{t("common.logoWord")}</span>
      <span className="rounded-[6px] bg-gold/16 px-2 py-[3px] text-[12px] leading-normal font-medium text-gold [&:lang(en)]:tracking-[.02em]">
        {t("admin.frame.tag")}
      </span>
      <PendingLinkIndicator />
    </Link>
  );
}
