import { getTranslations } from "next-intl/server";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { TextLink } from "@/components/layout/text-link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { SAVED_ADDRESS_LIMIT } from "@/lib/account/address-rules";
import type { CheckoutAddressNotice as Notice } from "@/lib/checkout/checkout-schema";

/**
 * What happened to "Save to my addresses", above the summary (specs/009-user-profile US3-4,
 * US3-5, contracts/ui-account.md "CheckoutAddressNotice"). Checkout always continues.
 */
export async function CheckoutAddressNotice({ notice }: { notice: Notice }) {
  const t = await getTranslations("checkout.addressNotice");
  const saved = notice === "saved";
  return (
    <Alert role="status" data-slot="checkout-address-notice" variant={saved ? "success" : "warning"}>
      <AlertDescription className="flex flex-col gap-1">
        <span>{notice === "notSaved" ? t("notSaved", { max: SAVED_ADDRESS_LIMIT }) : t(notice)}</span>
        {notice === "notSaved" ? (
          <TextLink kind="single" href="/account#addresses">
            {t("manageLink")}
            <PendingLinkIndicator />
          </TextLink>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
