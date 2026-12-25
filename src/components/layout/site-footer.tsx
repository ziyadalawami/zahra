import { getFormatter, getTranslations } from "next-intl/server";
import { ArchMark } from "@/components/brand/arch-mark";
import { DrawnGarden } from "@/components/garden/drawn-garden";
import { env } from "@/lib/env";
import { formatSlotTime, formatYear } from "@/lib/locale-format";
import { NAV_ITEMS } from "@/lib/nav-items";
import { STORE_CONTACT } from "@/lib/store-contact";
import { NavLink } from "./nav-link";
import { TextLink } from "./text-link";

/**
 * Shared footer (001 FR-004; redesign 2026-11-25; centred at every width since 2026-12-02, board
 * option 4a; 024 research R13 for the mark, ground and links, D-07 for its sizes): soft, light and
 * uncrowded, with no block of colour. Paper warms into the faintest blush toward the foot. One
 * centred column, the same on phones and desktops: the open arch mark in rose, a one-line
 * tagline, the main links (Z3, as in the header), the studio's email, district and hours in one
 * quiet line, and the copyright line; the email and privacy links read as text.
 * Under them the name, the page's own word alone ("Zahra" or "زهرة"), set very large in a rose that
 * fades into the blush, sinks past the foot of the page among two rows of drawn flowers, which lean
 * from the pointer or a tap (specs/030-home-depth-motion FR-042). On the home page it has a rounded
 * top (globals.css, "Footer").
 */
export async function SiteFooter() {
  const t = await getTranslations();
  const format = await getFormatter();
  // Locale-aware year in store time, Western digits (specs/019-admin-customers-formatting R8).
  const year = formatYear(format, new Date(), env.STORE_TIME_ZONE);
  const hours = t("contact.hoursValue", {
    open: formatSlotTime(format, STORE_CONTACT.hours.openMinute),
    close: formatSlotTime(format, STORE_CONTACT.hours.closeMinute),
  });

  return (
    <footer
      data-slot="site-footer"
      data-garden-area=""
      className="site-footer skip-offscreen relative isolate mt-auto overflow-hidden bg-linear-to-b from-paper from-25% to-blush-soft [--section-height:650px]"
    >
      <DrawnGarden
        layer="back"
        className="-z-1 h-[190px] lg:h-[300px]"
        seed={19}
        kinds={["spike", "cosmos", "grass", "sprig", "grass", "daisy"]}
        phone={{ density: 3.2, size: 0.8, tall: [170, 92] }}
        desktop={{ density: 1.9, size: 1.05, tall: [300, 130] }}
        open={0.7}
        push={0.22}
        reach={210}
        startAt={0.2}
      />
      <div className="relative z-2 mx-auto flex w-full max-w-6xl flex-col items-center px-4 pt-20 text-center sm:px-6 lg:pt-16">
        <ArchMark height={34} className="h-[30px] w-[23px] text-primary lg:h-[34px] lg:w-[26px]" />
        <p className="mt-4 font-display text-3xl leading-snug text-foreground sm:text-[2.25rem] lg:text-[1.875rem] [&_em]:font-normal [&_em]:text-primary [&_em]:not-italic [&:lang(ar)_em]:font-medium">
          {t.rich("footer.tagline", { em: (chunks) => <em>{chunks}</em> })}
        </p>
        <nav aria-label={t("footer.footerNavigation")} className="mt-6">
          <ul className="flex flex-wrap justify-center gap-x-3 lg:gap-x-5">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} tone="footer">
                  {t(`nav.${item.labelKey}`)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        {/* The studio in one quiet line (fictional details, shared with Contact). */}
        <address className="mt-5 flex flex-col items-center gap-x-3 text-sm text-muted-foreground not-italic sm:flex-row sm:flex-wrap sm:justify-center sm:gap-y-1">
          {/* A mail link, so a plain `<a>` with the in-sentence link style. */}
          <a href={`mailto:${STORE_CONTACT.email}`} className="text-link-inline">
            {STORE_CONTACT.email}
          </a>
          <span aria-hidden="true" className="hidden size-1 rounded-full bg-primary/40 sm:block" />
          <span>{t("contact.districtValue")}</span>
          <span aria-hidden="true" className="hidden size-1 rounded-full bg-primary/40 sm:block" />
          <span className="whitespace-nowrap">{hours}</span>
        </address>
        <div className="mt-4 flex flex-col items-center gap-x-3 gap-y-1 text-[0.8125rem] text-muted-foreground sm:flex-row sm:flex-wrap sm:justify-center">
          <p className="break-words">{t("footer.copyright", { year })}</p>
          <span aria-hidden="true" className="hidden size-1 rounded-full bg-primary/40 sm:block" />
          <p>{t("footer.madeWith")}</p>
          <span aria-hidden="true" className="hidden size-1 rounded-full bg-primary/40 sm:block" />
          <TextLink kind="inline" href="/privacy">
            {t("footer.privacy")}
          </TextLink>
        </div>
      </div>

      {/* The name set very large, in the page's own language only: the last thing on every page,
          fading into the blush as it sinks past the foot. Decorative; the logo and the copyright
          line name the store. */}
      <p
        aria-hidden="true"
        className="-mb-[0.22em] mt-[104px] -translate-y-[62px] px-[0.12em] text-center font-display text-[18.5vw] leading-[1.25] tracking-[-0.03em] whitespace-nowrap select-none lg:-mb-[0.34em] lg:mt-4 lg:-translate-y-11 lg:text-[20rem] lg:tracking-[-0.04em] [&:lang(ar)]:-translate-y-[74px] [&:lang(ar)]:tracking-normal lg:[&:lang(ar)]:-translate-y-[70px]"
      >
        <span className="bg-gradient-to-b from-primary/35 via-primary/12 to-primary/0 bg-clip-text text-transparent">
          {t("common.logoWord")}
        </span>
      </p>
      <DrawnGarden
        layer="front"
        className="z-1 h-[190px] lg:h-[300px]"
        seed={43}
        kinds={["blossom", "tulip", "rose", "cosmos", "spike", "bud", "daisy", "billy", "sprig", "grass", "blossom"]}
        phone={{ density: 5, size: 0.95, tall: [132, 64] }}
        desktop={{ density: 2.7, size: 1.3, tall: [238, 92] }}
        open={0.42}
        push={0.5}
        reach={150}
        startAt={0.2}
      />
    </footer>
  );
}
