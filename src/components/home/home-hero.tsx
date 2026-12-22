import { getImageProps } from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/layout/button-link";
import { getDirection, getOtherLocale } from "@/i18n/locale-config";
import { HOME_HERO } from "@/lib/home-hero";

/** Where the phone crop is used: narrow screens in portrait, taller than 4:5. */
const PHONE_MEDIA = "(max-width: 767px) and (max-aspect-ratio: 4/5)";

/**
 * The shop window (specs/025-home-and-story FR-010, FR-011, research R3; board `Final`): the studio
 * photo behind window bars. On desktop the whole first screen is the window, with the shop's two
 * names on its top middle pane and the words over the photo's foot. On phones the window sits on a
 * sill with the words under it, and it is the part that gets shorter so the button stays on the
 * first screen. Heights and bars are in globals.css under "Shop window". It needs no JavaScript.
 */
export async function HomeHero() {
  const locale = await getLocale();
  const twinLocale = getOtherLocale(locale === "ar" ? "ar" : "en");
  const [t, tCommon, tTwin] = await Promise.all([
    getTranslations("home.hero"),
    getTranslations("common"),
    getTranslations({ locale: twinLocale, namespace: "common" }),
  ]);
  // Art direction (mobile-perf 2026-11-30): a portrait phone gets its own crop at half the pixels.
  // Either photo can be the page's largest, so both load early with high priority instead of a
  // preload (next/image docs).
  const common = {
    alt: t("alt"),
    fill: true,
    // An image mode, not placeholder text (the lint rule only means the latter).
    placeholder: "blur",
    loading: "eager",
    fetchPriority: "high",
  } as const;
  const { props: phone } = getImageProps({
    ...common,
    src: HOME_HERO.phoneImage,
    // On a phone the window shows the photo about 1.1 times as wide as the screen. 102vw lets a
    // 3x phone take the 1200 px file instead of the 1920 px one, with no difference to see.
    sizes: "102vw",
  });
  const { props: wide } = getImageProps({
    ...common,
    src: HOME_HERO.image,
    // The photo is enlarged by 14%. Under 1280 px the desktop window is taller than the photo's
    // shape, so object-cover shows a middle slice of a wider photo.
    sizes: "(min-width: 1024px) and (max-width: 1279px) 160vw, 120vw",
  });

  return (
    <section
      data-slot="home-hero"
      data-ground="dark"
      aria-labelledby="hero-heading"
      className="home-hero relative bg-pomegranate"
    >
      <div className="home-hero-window relative isolate overflow-hidden border-x-[9px] border-pomegranate bg-studio-dark lg:border-x-[14px]">
        <div className="absolute inset-0 scale-[1.14]">
          <picture>
            <source media={PHONE_MEDIA} srcSet={phone.srcSet} sizes={phone.sizes} />
            <img
              {...wide}
              alt={wide.alt}
              className="hero-photo-enter object-cover object-[50%_60%] lg:object-center"
            />
          </picture>
        </div>
        {/* The panes: three small ones over one large one on phones, 22/56/22 twice on desktop. */}
        <div
          aria-hidden="true"
          className="window-panes absolute inset-0 grid grid-cols-3 grid-rows-[84px_1fr] gap-[7px] lg:grid-cols-[22fr_56fr_22fr] lg:grid-rows-[132px_1fr]"
        >
          <span className="bg-studio-dark/[.42]" />
          <span className="bg-studio-dark/[.42]" />
          <span className="bg-studio-dark/[.42]" />
          <span className="col-span-full lg:col-span-1" />
          <span className="hidden lg:block" />
          <span className="hidden lg:block" />
        </div>
        <p
          aria-hidden="true"
          data-slot="home-hero-names"
          className="window-names absolute inset-x-0 top-0 hidden h-[132px] items-center justify-center gap-[29px] font-display text-[58px] leading-none text-gold lg:flex"
        >
          <span className="[&:lang(en)]:tracking-[-0.025em]">{tCommon("logoWord")}</span>
          <span lang={twinLocale} dir={getDirection(twinLocale)} className="[&:lang(en)]:tracking-[-0.025em]">
            {tTwin("logoWord")}
          </span>
        </p>
        <div aria-hidden="true" className="window-foot absolute inset-x-0 bottom-0 hidden h-[430px] lg:block" />
      </div>
      <div
        aria-hidden="true"
        className="window-sill h-[10px] shrink-0 border-t border-gold/[.34] bg-pomegranate-hover lg:hidden"
      />
      <div className="hero-enter page-wrap flex w-full shrink-0 flex-col gap-3 pt-7 lg:absolute lg:inset-x-0 lg:bottom-[72px] lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:pt-0">
        <h1
          id="hero-heading"
          className="text-[40px] leading-[1.1] text-paper lg:max-w-[720px] lg:text-[68px] lg:leading-[1.05] [&:lang(ar)]:leading-[1.3]"
        >
          {t.rich("heading", { em: (chunks) => <em>{chunks}</em> })}
        </h1>
        <div className="flex flex-col items-start lg:max-w-[360px] lg:pb-[6px]">
          <p className="text-[15px] leading-normal text-paper/[.82] lg:text-[18px] lg:leading-[1.55] lg:text-paper/[.86]">
            {t("body")}
          </p>
          <ButtonLink href={HOME_HERO.href} variant="paper" className="fit-button mt-[22px]">
            {t("cta")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
