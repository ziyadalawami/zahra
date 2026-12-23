import { PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AccountLogOut } from "@/components/account/account-log-out";
import { AccountNotice } from "@/components/account/account-notice";
import { AccountSection } from "@/components/account/account-section";
import { AddressLimitNotice } from "@/components/account/address-limit-notice";
import { ChangePasswordForm } from "@/components/account/change-password-form";
import { addressDisplayName } from "@/components/account/saved-address-card";
import { SavedAddressList } from "@/components/account/saved-address-list";
import { ProfileForm } from "@/components/account/profile-form";
import { SetPasswordLinkForm } from "@/components/account/set-password-link-form";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { resolveLocale } from "@/i18n/resolve-locale";
import { canAddAddress } from "@/lib/account/address-rules";
import { listSavedAddresses } from "@/lib/account/address-store";
import { parseAccountNotice } from "@/lib/account/notices";
import { hasPassword, readProfile } from "@/lib/account/profile-store";
import { requireCustomer } from "@/lib/checkout/access";
import { buildPageMetadata } from "@/lib/page-metadata";
import { AccountShell } from "@/components/account/account-shell";
import { AccountSectionNav } from "@/components/account/account-section-nav";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// One customer's account: read on every request, never cached or indexed
// (specs/009-user-profile contracts/routes.md "/account"). No loading.tsx (research R5).
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "account" });
  return buildPageMetadata({ title: t("title"), description: t("description"), href: "/account", noIndex: true });
}

export default async function AccountPage({ params, searchParams }: PageProps) {
  const locale = await resolveLocale(params);
  const session = await requireCustomer(locale, "/account", "account", { readActionCookies: true });
  const userId = session.user.id;
  const t = await getTranslations({ locale, namespace: "account" });
  const [profile, addresses, passwordSet] = await Promise.all([
    readProfile(userId),
    listSavedAddresses(userId),
    hasPassword(userId),
  ]);
  const notice = parseAccountNotice((await searchParams).notice);
  // After the default was deleted, the new default is first in the list (US2-6).
  const newDefaultName = addresses[0] ? addressDisplayName(addresses[0]) : undefined;

  return (
    <AccountShell
      current="account"
      id="account-title"
      title={t.rich("pageHeading", { em: (chunks) => <em>{chunks}</em> })}
      body={t("description")}
      frame="page-wrap grid grid-cols-[minmax(0,1fr)] gap-5 pt-8 pb-24 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-16 lg:pt-12"
    >
      {/* The list's column is as tall as the panels, so the list can stay in view. */}
      <div className="hidden lg:block">
        <AccountSectionNav />
      </div>
      <div className="flex min-w-0 flex-col gap-5">
        <AccountSection id="details" heading={t("details.heading")} description={t("details.description")}>
          <ProfileForm defaults={{ name: profile.name, phone: profile.phone ?? "" }} email={profile.email} />
        </AccountSection>
        <AccountSection
          id="addresses"
          heading={t("addresses.heading")}
          description={t("addresses.description")}
          action={
            canAddAddress(addresses.length) ? (
              <Button asChild size="sm" className="relative">
                <Link href="/account/addresses/new">
                  <PlusIcon aria-hidden="true" strokeWidth={1.25} className="size-[18px]" />
                  {t("addresses.add")}
                  <PendingLinkIndicator />
                </Link>
              </Button>
            ) : (
              <AddressLimitNotice />
            )
          }
        >
          <div className="flex flex-col gap-5">
            {notice ? <AccountNotice notice={notice} newDefaultName={newDefaultName} /> : null}
            <SavedAddressList addresses={addresses} />
          </div>
        </AccountSection>
        {/* A Google-only account has no password yet: it gets "Set a password" (specs/021 FR-022). */}
        <AccountSection
          id="password"
          heading={t("password.heading")}
          description={passwordSet ? t("password.description") : undefined}
        >
          {passwordSet ? <ChangePasswordForm /> : <SetPasswordLinkForm email={profile.email} />}
        </AccountSection>
        <AccountLogOut />
      </div>
    </AccountShell>
  );
}
