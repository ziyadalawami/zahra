import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { ADMIN_CLIENT_NAMESPACES, pickMessages } from "@/i18n/client-messages";
import { resolveLocale } from "@/i18n/resolve-locale";

type LayoutProps = { children: ReactNode; params: Promise<{ locale: string }> };

/**
 * Gives the admin pages' client components the admin text, which the shop's pages don't get
 * (client-messages.ts). It checks nothing and shows nothing: layouts are kept across client
 * navigations, so every page calls `requireAdmin` and draws the frame itself with `AdminPage`
 * (specs/008-admin-panel FR-002, research R2; 029 research R1).
 */
export default async function AdminLayout({ children, params }: LayoutProps) {
  const locale = await resolveLocale(params);
  const clientMessages = pickMessages(await getMessages({ locale }), ADMIN_CLIENT_NAMESPACES);
  return <NextIntlClientProvider messages={clientMessages}>{children}</NextIntlClientProvider>;
}
