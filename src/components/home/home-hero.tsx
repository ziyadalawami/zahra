import { getImageProps } from "next/image";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/layout/button-link";
import { HOME_HERO } from "@/lib/home-hero";
import { softPlaceholder } from "@/lib/soft-placeholder";

/** Where the phone crop is used: narrow screens in portrait, taller than 4:5. */
const PHONE_MEDIA = "(max-width: 767px) and (max-aspect-ratio: 4/5)";

/**
 * The home page's opening (hero round 2026-12-31, mocks C and D; it replaced the window panes of
 * 025). From 1024px the studio photo fills the first screen, the header lies on it and the words
 * stand together in its lower corner. Below that the same room is seen through the arch of the logo
 * and fades into the pomegranate, where the words are. The photo is the part that gets shorter, so
 * the button stays on the first screen. Sizes and shades are in globals.css under "Home hero".
 */
export async function HomeHero() {
  const t = await getTranslations("home.hero");
  // Art direction (mobile-perf 2026-11-30): a portrait phone gets its own crop at half the pixels.
  // Either photo can be the page's largest, so both load early with high priority instead of a
  // preload (next/image docs).
  const common = {
    alt: t("alt"),
    fill: true,
    loading: "eager",
    fetchPriority: "high",
  } as const;
  const { props: phone } = getImageProps({
    ...common,
    src: HOME_HERO.phoneImage,
    placeholder: softPlaceholder(HOME_HERO.phoneImage),
    // On a phone the arch shows the photo about 1.1 times as wide as the screen. 102vw lets a
    // 3x phone take the 1200 px file instead of the 1920 px one, with no difference to see.
    sizes: "102vw",
  });
  const { props: wide } = getImageProps({
    ...common,
    src: HOME_HERO.image,
    placeholder: softPlaceholder(HOME_HERO.image),
    // On screens taller than the photo's shape it is wider than the screen.
    sizes: "115vw",
  });

  return (
    <section
      data-slot="home-hero"
      data-ground="dark"
      aria-labelledby="hero-heading"
      className="home-hero relative bg-pomegranate"
    >
      <div className="home-hero-window relative isolate overflow-hidden bg-studio-dark">
        {/* Drifts up a little while the next wall covers it (globals.css, "Window cover"), so it is a
            little longer than the room it fills. */}
        <div data-slot="home-hero-photo" className="absolute inset-x-0 top-0 -bottom-[4%]">
          <picture>
            <source media={PHONE_MEDIA} srcSet={phone.srcSet} sizes={phone.sizes} />
            <img {...wide} alt={wide.alt} className="hero-photo-enter object-cover lg:object-top" />
          </picture>
        </div>
        <div aria-hidden="true" className="home-hero-veil absolute inset-0" />
      </div>
      <div className="hero-enter relative flex w-full shrink-0 flex-col items-start px-4 lg:absolute lg:inset-x-0 lg:bottom-0 lg:px-16 lg:pb-16">
        <h1
          id="hero-heading"
          className="text-[38px] leading-[1.08] text-paper lg:text-[clamp(44px,4.1vw,60px)] lg:[&_em]:block [&:lang(ar)]:leading-[1.3]"
        >
          {t.rich("heading", { em: (chunks) => <em>{chunks}</em> })}
        </h1>
        <p className="mt-3 text-[15px] leading-normal text-paper/[.86] lg:mt-[18px] lg:text-[18px]">{t("body")}</p>
        <ButtonLink href={HOME_HERO.href} variant="paper" className="fit-button mt-5 lg:mt-[26px]">
          {t("cta")}
        </ButtonLink>
      </div>
      <div
        aria-hidden="true"
        data-slot="home-hero-shade"
        className="pointer-events-none absolute inset-x-0 top-0 -bottom-[100vh] bg-studio-dark opacity-0"
      />
    </section>
  );
}
