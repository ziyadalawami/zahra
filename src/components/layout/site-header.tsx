import { OfflineNotice } from "@/components/connection/offline-notice";
import { SiteLogo } from "@/components/brand/site-logo";
import { HeaderCartLink } from "@/components/cart/header-cart-link";
import { Link } from "@/i18n/navigation";
import { HeaderAccount } from "./header-account";
import { HeaderSearchToggle } from "./header-search-toggle";
import { LanguageSwitch } from "./language-switch";
import { MainNav } from "./main-nav";
import { MenuFoot } from "./menu-foot";
import { MobileMenu } from "./mobile-menu";
import { SearchOccasions } from "./search-occasions";

/**
 * The shared header (FR-002; specs/024-brand-foundation research R7, contracts/pieces.md
 * "Header"): a pomegranate bar, 60px tall on phones and 76px from 1024px, that stays at the top
 * while scrolling (D-05). Phones: the logo, then search, basket and the menu button. From 1024px:
 * a three-column grid with the logo, the four main links in the middle and, at the end, the
 * language link, search, account and basket. The whole row mirrors in RTL through logical
 * utilities. The search panel, the account menu and the phone menu open from it.
 */
export async function SiteHeader() {
  return (
    <header data-ground="dark" className="sticky top-0 z-40 bg-pomegranate">
      {/* At the top of the sticky header, so it stays in view while scrolling (specs/023-offline-forms US3). */}
      <OfflineNotice />
      <div data-slot="header-row" className="relative flex h-[60px] items-center justify-between ps-4 pe-[6px] lg:grid lg:h-[76px] lg:grid-cols-[1fr_auto_1fr] lg:ps-16 lg:pe-[52px]">
        <Link href="/" data-slot="logo-link" className="inline-flex h-11 shrink-0 items-center justify-self-start">
          <SiteLogo />
        </Link>

        <MainNav className="hidden lg:flex" />

        {/* Phones keep room for all three buttons: on a slow connection they can arrive one by one. */}
        <div className="flex min-w-[132px] items-center lg:min-w-0 lg:justify-end">
          <LanguageSwitch className="me-3 hidden lg:inline-flex" />
          <HeaderSearchToggle>
            <SearchOccasions />
          </HeaderSearchToggle>
          <div className="hidden lg:flex">
            <HeaderAccount variant="inline" />
          </div>
          <HeaderCartLink />
          <MobileMenu className="lg:hidden">
            <HeaderAccount variant="panel" />
            <MenuFoot />
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
