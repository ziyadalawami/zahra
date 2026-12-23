import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { PageOpening } from "@/components/layout/page-opening";

type AddressPageShellProps = {
  /** The heading with its accent word, and the plain words for the last step of the path. */
  title: ReactNode;
  crumb: string;
  description: string;
  children: ReactNode;
};

/**
 * The add and edit address pages' frame (specs/028-account-auth-errors research R6, board
 * `AccountAddress`): the dark opening with the path back to My account, then the form's panel.
 */
export async function AddressPageShell({ title, crumb, description, children }: AddressPageShellProps) {
  const t = await getTranslations("accountMenu");
  return (
    <>
      <PageOpening
        id="address-title"
        title={title}
        lead={description}
        crumbs={[{ href: "/account#addresses", label: t("account") }, { label: crumb }]}
      />
      <div className="page-wrap max-w-[840px] pt-10 pb-24">{children}</div>
    </>
  );
}
