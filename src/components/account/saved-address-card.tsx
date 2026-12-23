import { PencilIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { SavedAddress } from "../../../generated/prisma/client";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import { DeleteAddressForm } from "./delete-address-form";
import { SetDefaultForm } from "./set-default-form";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";

/** The name that identifies an address: its label, or the recipient when it has none. */
export function addressDisplayName(address: Pick<SavedAddress, "label" | "recipientName">): string {
  return address.label ?? address.recipientName;
}

/**
 * One saved address in the list (specs/009-user-profile FR-013, contracts/ui-account.md
 * "SavedAddressCard"). Text the customer typed keeps its own direction (`dir="auto"`); the phone
 * is digits, so always left to right.
 */
export async function SavedAddressCard({ address }: { address: SavedAddress }) {
  const t = await getTranslations("account.addresses");
  const name = addressDisplayName(address);

  return (
    <li
      data-slot="saved-address"
      data-default={address.isDefault ? "true" : undefined}
      className="flex min-w-0 flex-col gap-3 rounded-md border border-border bg-card p-5 data-default:border-primary data-default:ring-1 data-default:ring-primary"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 dir="auto" className="min-w-0 text-xl break-words">
          {name}
        </h3>
        {address.isDefault ? <StatusPill kind="done">{t("default")}</StatusPill> : null}
      </div>
      <div className="flex flex-col text-[15px] leading-[1.55] text-muted-foreground">
        {address.label ? (
          <span dir="auto" className="break-words">
            {address.recipientName}
          </span>
        ) : null}
        <span dir="ltr" className="text-start">
          {address.recipientPhone}
        </span>
        <span dir="auto" className="break-words">
          {address.addressStreet}
        </span>
        <span dir="auto" className="break-words">
          {t("areaCity", { area: address.addressArea, city: address.addressCity })}
        </span>
        {address.addressNotes ? (
          <span dir="auto" className="break-words whitespace-pre-line">
            {address.addressNotes}
          </span>
        ) : null}
      </div>
      <div className="mt-auto flex flex-wrap items-start gap-1">
        <Button asChild variant="outline" size="sm" className="relative">
          <Link href={`/account/addresses/${address.id}`} aria-label={t("editLabel", { name })}>
            <PencilIcon aria-hidden="true" strokeWidth={1.25} className="size-4" />
            {t("edit")}
            <PendingLinkIndicator />
          </Link>
        </Button>
        <DeleteAddressForm addressId={address.id} name={name} />
        {address.isDefault ? null : <SetDefaultForm addressId={address.id} name={name} />}
      </div>
    </li>
  );
}
