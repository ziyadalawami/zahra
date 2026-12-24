import { HouseIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { LanguageSwitch } from "@/components/layout/language-switch";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import { AdminLogOut } from "./admin-log-out";

const ROW_CLASSES =
  "relative inline-flex min-h-11 w-fit items-center gap-2 text-ink no-underline underline-offset-4 hover:underline in-data-[ground=dark]:text-paper";

/** Who is logged in, the way back to the shop, the language and "Log out" (boards `.foot`). */
export function AdminFootLinks({ userName }: { userName: string }) {
  const t = useTranslations("admin.frame");
  return (
    <>
      <p className="break-words">
        {t.rich("loggedInAs", { name: () => <bdi>{userName}</bdi> })}
      </p>
      <Link href="/" className={ROW_CLASSES}>
        <HouseIcon aria-hidden="true" strokeWidth={1.25} className="size-4" />
        {t("backToStore")}
        <PendingLinkIndicator />
      </Link>
      <LanguageSwitch tone="row" className={ROW_CLASSES} />
      <AdminLogOut className={ROW_CLASSES} />
    </>
  );
}
