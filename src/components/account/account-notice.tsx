import { getTranslations } from "next-intl/server";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { AccountNotice as Notice } from "@/lib/account/notices";

/**
 * The result of an address action that redirected back to the account page
 * (specs/009-user-profile contracts/routes.md "/account"). `newDefaultName` names the address
 * that became the default after the default was deleted (US2-6).
 */
export async function AccountNotice({ notice, newDefaultName }: { notice: Notice; newDefaultName?: string }) {
  const t = await getTranslations("account.notices");
  const missing = notice === "missing";
  const text =
    notice === "addressDeletedNewDefault" ? t("addressDeletedNewDefault", { name: newDefaultName ?? "" }) : t(notice);
  return (
    <Alert role="status" data-slot="account-notice" variant={missing ? "warning" : "success"}>
      <AlertDescription>{text}</AlertDescription>
    </Alert>
  );
}
