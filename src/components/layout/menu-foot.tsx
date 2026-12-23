import { getFormatter, getTranslations } from "next-intl/server";
import { formatSlotTime } from "@/lib/locale-format";
import { STORE_CONTACT } from "@/lib/store-contact";
import { LanguageSwitch } from "./language-switch";

/**
 * The foot of the phone menu (specs/026-shop-and-product FR-034, board `ShopMenu`): the studio's
 * area and hours, the same as on Contact, and the language switch.
 */
export async function MenuFoot() {
  const [t, format] = await Promise.all([getTranslations("contact"), getFormatter()]);
  return (
    <div data-slot="menu-foot" className="mt-auto flex items-end justify-between gap-4 px-4 pt-8 pb-7">
      <p className="text-sm leading-[1.7] text-paper/70">
        <span className="block">{t("districtValue")}</span>
        <span className="block">
          {t("hoursValue", {
            open: formatSlotTime(format, STORE_CONTACT.hours.openMinute),
            close: formatSlotTime(format, STORE_CONTACT.hours.closeMinute),
          })}
        </span>
      </p>
      <LanguageSwitch tone="menu" />
    </div>
  );
}
