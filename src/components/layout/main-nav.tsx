import { getTranslations } from "next-intl/server";
import { NAV_ITEMS } from "@/lib/nav-items";
import { NavLink } from "./nav-link";

type MainNavProps = { className?: string };

/**
 * Inline navigation, shown at 1024px and wider (FR-018). Since 024 (contracts/pieces.md "Header")
 * it is the board's four links, 40px apart, in the Z3 style: Home is left out, as the logo leads
 * home. The phone menu keeps all five.
 */
export async function MainNav({ className }: MainNavProps) {
  const t = await getTranslations("nav");

  return (
    <nav aria-label={t("mainNavigation")} data-slot="main-nav" className={className}>
      <ul className="flex items-center gap-x-10">
        {NAV_ITEMS.filter((item) => item.href !== "/").map((item) => (
          <li key={item.href}>
            <NavLink href={item.href}>{t(item.labelKey)}</NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
