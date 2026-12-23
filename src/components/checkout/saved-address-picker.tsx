"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ChoiceCard } from "@/components/ui/choice-card";
import type { AddressFormValues } from "@/lib/account/address-rules";

export type PickerAddress = {
  id: string;
  name: string;
  summary: string;
  isDefault: boolean;
  values: AddressFormValues;
};

type SavedAddressPickerProps = {
  addresses: PickerAddress[];
  /** A saved address id, or "new". */
  selected: string;
  onChoose: (value: string) => void;
  /** The empty GET form the radios and "Use this address" belong to. */
  formId: string;
};

/**
 * Choose a saved address at checkout (specs/009-user-profile US3, research R6; specs/027-cart-and-
 * checkout research R9). Forms can't be nested, so the radios and the button point to an empty GET
 * form that stands outside: without JavaScript, "Use this address" reloads `/checkout?address=…`
 * with the details filled. With JavaScript, choosing a card fills the details at once.
 */
export function SavedAddressPicker({ addresses, selected, onChoose, formId }: SavedAddressPickerProps) {
  const t = useTranslations("checkout.savedAddresses");
  return (
    <fieldset data-slot="saved-address-picker" className="flex min-w-0 flex-col gap-[10px]">
      <legend className="sr-only">{t("legend")}</legend>
      {addresses.map((address) => (
        <ChoiceCard
          key={address.id}
          form={formId}
          name="address"
          value={address.id}
          defaultChecked={selected === address.id}
          onChange={() => onChoose(address.id)}
        >
          <span className="flex flex-wrap items-center gap-2">
            <span dir="auto" className="min-w-0 font-display text-lg leading-snug font-light break-words">
              {address.name}
            </span>
            {address.isDefault ? (
              <span className="inline-flex h-[22px] items-center rounded-full bg-accent px-[10px] text-xs font-medium text-success">
                {t("default")}
              </span>
            ) : null}
          </span>
          <span dir="auto" className="mt-1 text-[13px] break-words text-muted-foreground">
            {address.summary}
          </span>
        </ChoiceCard>
      ))}
      <ChoiceCard
        form={formId}
        name="address"
        value="new"
        defaultChecked={selected === "new"}
        onChange={() => onChoose("new")}
      >
        <span className="font-display text-lg leading-snug font-light">{t("newAddress")}</span>
      </ChoiceCard>
      <Button type="submit" form={formId} variant="outline" size="sm" className="hidden self-start noscript:inline-flex">
        {t("useThis")}
      </Button>
    </fieldset>
  );
}
