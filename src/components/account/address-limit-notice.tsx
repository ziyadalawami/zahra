import { getTranslations } from "next-intl/server";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { SAVED_ADDRESS_LIMIT } from "@/lib/account/address-rules";

/** Shown instead of "Add address" at 10 saved addresses (specs/009-user-profile US2-8, FR-011). */
export async function AddressLimitNotice() {
  const t = await getTranslations("account.addresses");
  return (
    <Alert still role="status" data-slot="address-limit">
      <AlertDescription>{t("limitReached", { max: SAVED_ADDRESS_LIMIT })}</AlertDescription>
    </Alert>
  );
}
