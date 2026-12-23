"use client";

import {
  HeartIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PackageIcon,
  StarIcon,
  UserRoundIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect } from "react";
import { UserIcon } from "@/components/icons/user-icon";
import { IconButton } from "@/components/ui/icon-button";
import { Link, usePathname } from "@/i18n/navigation";
import { useMenuPrefetch } from "./menu-prefetch";
import { PendingLinkIndicator } from "./pending-link-indicator";
import { useSession } from "@/lib/auth/auth-client";
import { isAdminUser } from "@/lib/auth/public-session";
import { isAuthPath } from "@/lib/auth/safe-return-path";
import { cn } from "@/lib/utils";
import { AccountMenu } from "./account-menu";
import { useLogOut } from "./use-log-out";

/** A row of the phone menu (board `ShopMenu`): 48 px, the icon, then the words. */
const ROW_CLASSES =
  "relative flex min-h-12 w-full items-center gap-3 text-base text-paper/86 no-underline transition-colors duration-150 hover:text-paper";
const ROW_ICON = { "aria-hidden": true, strokeWidth: 1.25, className: "size-5 shrink-0" } as const;
/** The rows' own margins, inside the menu. */
const PANEL_CLASSES = "px-4 pt-7";

type HeaderAccountProps = {
  /** `inline`: desktop header; `panel`: inside the mobile menu. */
  variant: "inline" | "panel";
};

/**
 * The header's account area (research R3, contracts/ui-auth.md header table). The session is
 * read in the browser so every page stays statically rendered. While it loads, an invisible
 * placeholder the size of the login link keeps the header from shifting.
 */
export function HeaderAccount({ variant }: HeaderAccountProps) {
  const t = useTranslations("nav");
  const prefetch = useMenuPrefetch();
  const locale = useLocale();
  const pathname = usePathname();
  const { data, isPending, refetch } = useSession();

  // Coming back through the back/forward cache must never show a stale logged-in header.
  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) void refetch();
    }
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [refetch]);

  if (isPending) {
    // The same size as what replaces it, so nothing shifts.
    return variant === "inline" ? (
      <span aria-hidden="true" className="invisible inline-block size-11 shrink-0" />
    ) : (
      <div aria-hidden="true" className={cn(PANEL_CLASSES, "invisible")}>
        <span className={ROW_CLASSES}>{t("login")}</span>
      </div>
    );
  }

  if (!data) {
    // Come back to this page after logging in, except from another auth page (FR-016).
    const href = isAuthPath(pathname)
      ? "/login"
      : { pathname: "/login", query: { next: `/${locale}${pathname === "/" ? "" : pathname}` } };
    // In the header: a round account icon named "Log in" (024 T037); in the phone menu: the text link.
    return variant === "inline" ? (
      <IconButton asChild>
        <Link href={href} prefetch={prefetch}>
          <UserIcon className="size-[22px]" />
          <span className="sr-only">{t("login")}</span>
        </Link>
      </IconButton>
    ) : (
      <div className={PANEL_CLASSES}>
        <Link href={href} prefetch={prefetch} className={ROW_CLASSES}>
          <UserRoundIcon {...ROW_ICON} />
          {t("login")}
          <PendingLinkIndicator />
        </Link>
      </div>
    );
  }

  const isAdmin = isAdminUser(data.user);
  if (variant === "inline") {
    return <AccountMenu name={data.user.name} email={data.user.email} isAdmin={isAdmin} />;
  }
  return <AccountPanel name={data.user.name} email={data.user.email} isAdmin={isAdmin} />;
}

const ACCOUNT_LINKS = [
  { href: "/account", labelKey: "account", icon: UserRoundIcon },
  { href: "/orders", labelKey: "orders", icon: PackageIcon },
  { href: "/wishlist", labelKey: "wishlist", icon: HeartIcon },
  { href: "/reviews", labelKey: "reviews", icon: StarIcon },
] as const;

/**
 * In the phone menu (board `ShopMenu`; specs/026-shop-and-product FR-034, FR-035): the four account
 * links, and what the board doesn't draw: who is logged in, the admin panel for staff, and "Log out".
 */
function AccountPanel({ name, email, isAdmin }: { name: string; email: string; isAdmin: boolean }) {
  const t = useTranslations("accountMenu");
  const prefetch = useMenuPrefetch();
  const tErrors = useTranslations("auth.errors");
  const { status, logOut } = useLogOut();
  const links = isAdmin
    ? [...ACCOUNT_LINKS, { href: "/admin", labelKey: "admin", icon: LayoutDashboardIcon } as const]
    : ACCOUNT_LINKS;

  return (
    <section className={PANEL_CLASSES}>
      <p className="mb-2 text-sm leading-[1.6] text-paper/70">
        {t("signedInAs")} <bdi className="font-medium break-words text-paper">{name}</bdi>
        <span className="block">
          <bdi dir="ltr" className="break-all">
            {email}
          </bdi>
        </span>
      </p>
      <ul>
        {links.map(({ href, labelKey, icon: Icon }) => (
          <li key={href}>
            <Link prefetch={prefetch} href={href} className={ROW_CLASSES}>
              <Icon {...ROW_ICON} />
              {t(labelKey)}
              <PendingLinkIndicator />
            </Link>
          </li>
        ))}
        <li>
          <button
            type="button"
            disabled={status === "pending"}
            aria-busy={status === "pending"}
            onClick={() => void logOut()}
            className={cn(ROW_CLASSES, "cursor-pointer disabled:opacity-60")}
          >
            <LogOutIcon {...ROW_ICON} className="size-5 shrink-0 rtl:-scale-x-100" />
            {status === "pending" ? t("loggingOut") : t("logOut")}
          </button>
        </li>
      </ul>
      {status === "error" ? (
        <p role="alert" className="text-sm font-medium text-gold">
          {tErrors("unexpected")}
        </p>
      ) : null}
    </section>
  );
}
