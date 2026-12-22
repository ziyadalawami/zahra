import { getTranslations } from "next-intl/server";
import { ArchMark } from "@/components/brand/arch-mark";
import { ButtonLink } from "@/components/layout/button-link";
import { SectionHeading } from "./section-heading";

/** The string round the two knobs, crossed between them, with its loose end below. */
const STRING_PATH =
  "M 290 195 A 13 13 0 1 1 289.9 195 M 280 210 L 300 295 M 300 210 L 280 295 M 290 284 A 13 13 0 1 0 290.1 284 M 299.1 306.1 C 324.8 341.52, 301.6 356.36, 342.2 363.78";

/**
 * The page's last section (specs/025-home-and-story FR-018, research R8, board `Final`): the gift
 * message customers can add at checkout (specs/007-checkout), shown as a card in a kraft envelope.
 * As the envelope scrolls up the screen its string unties, the flap folds back and the card rises.
 * It is driven by the scroll with CSS only (globals.css, "Gift envelope"), so nothing waits for
 * JavaScript, and it simply rests open with reduced motion, in browsers without scroll-driven
 * animations, and while the keyboard is on the button.
 *
 * The envelope and its sample card are decoration, hidden from assistive tech.
 */
export async function NoteBand() {
  const t = await getTranslations("home.note");
  return (
    <section
      data-slot="home-note"
      data-ground="dark"
      aria-labelledby="home-note-title"
      className="gift-note skip-offscreen [--section-height:675px] overflow-x-clip bg-pomegranate text-paper"
    >
      <div className="page-wrap flex flex-col items-center py-16 lg:py-[72px]">
        <SectionHeading
          id="home-note-title"
          title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
          body={t("body")}
          bodyClassName="lg:max-w-[520px]"
          align="center"
        />
        <div
          aria-hidden="true"
          data-slot="gift-envelope"
          className="envelope relative mt-[140px] aspect-[350/224] w-[min(350px,100%)] lg:mt-[205px] lg:w-[480px]"
        >
          <div className="absolute inset-0 rounded-[4px] bg-kraft-back" />
          <div className="envelope-flap absolute inset-x-0 top-px z-1 h-[56%]">
            <div className="envelope-flap-inside size-full bg-kraft-back [clip-path:polygon(0_100%,100%_100%,50%_0)]" />
          </div>
          <div className="envelope-card absolute inset-x-[6%] top-[10%] bottom-[8%] z-2 flex flex-col items-center rounded-[4px] bg-card p-[min(18px,5.1cqw)] text-center font-display font-light text-foreground">
            <ArchMark height={24} className="text-primary" />
            <p className="mt-2 text-[min(19px,5.4cqw)] leading-[1.35] lg:text-[25px]">
              {t("sampleLine1")}
              <br />
              {t("sampleLine2")}
            </p>
            <p className="mt-2 text-[min(15px,4.3cqw)] leading-[1.4] text-muted-foreground lg:text-[18px]">
              {t("sampleSign")}
            </p>
          </div>
          <div className="absolute inset-0 z-3 rounded-[4px] bg-kraft [clip-path:polygon(0_0,50%_52%,100%_0,100%_100%,0_100%)]" />
          <div className="envelope-flap envelope-flap-outside absolute inset-x-0 top-px z-4 h-[56%]">
            <div className="size-full bg-kraft-fold [clip-path:polygon(0_0,100%_0,50%_100%)]" />
          </div>
          {/* Drawn at 580 wide, so its line is about 1.6 px at both sizes. */}
          <svg
            viewBox="0 0 580 371.2"
            focusable="false"
            className="pointer-events-none absolute inset-0 z-5 size-full overflow-visible"
          >
            <path
              d={STRING_PATH}
              pathLength={1}
              fill="none"
              strokeLinecap="round"
              className="envelope-string stroke-pomegranate stroke-[2.65] lg:stroke-[1.93]"
            />
          </svg>
          <span className="envelope-knob envelope-knob-top top-[56%]" />
          <span className="envelope-knob top-[80%]" />
        </div>
        <ButtonLink href="/shop" variant="paper" className="mt-8 w-full max-w-[358px] lg:w-auto">
          {t("cta")}
        </ButtonLink>
      </div>
    </section>
  );
}
