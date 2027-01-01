import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { DrawnGarden } from "@/components/garden/drawn-garden";
import { ButtonLink } from "@/components/layout/button-link";
import { formatStepNumber } from "@/lib/locale-format";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";
import { ArrangeDrawing, DeliverDrawing, PickDrawing, WrapDrawing } from "./step-drawings";
import { DesktopThreadToCard } from "./thread-to-card";

type StepId = "pick" | "arrange" | "wrap" | "deliver";

const STEPS: readonly { id: StepId; drawing: ReactNode }[] = [
  { id: "pick", drawing: <PickDrawing /> },
  { id: "arrange", drawing: <ArrangeDrawing /> },
  { id: "wrap", drawing: <WrapDrawing /> },
  { id: "deliver", drawing: <DeliverDrawing /> },
];

/**
 * The dotted rose thread: down the page between the rows on phones, across the steps on desktop. There
 * it comes in from the side of the page, however wide, and ends heading down, where
 * `DesktopThreadToCard` takes over.
 */
const PHONE_THREAD =
  "M 86 -16 L 86 88 C 86 188 272 164 272 264 C 272 364 86 340 86 440 C 86 540 272 516 272 616 L 272 712";
const DESKTOP_THREAD =
  "M -704 110 C -500 40, -188 230, -64 150 S 150 70, 164 120 S 330 200, 492 120 S 700 60, 820 120 S 1000 200, 1148 120 S 1345 70, 1345 150";

/**
 * "How a bouquet is made" (specs/025-home-and-story FR-017, research R9, board `Final`): four
 * fine-line drawings on one dotted thread, from the crate of stems to the front door, then a link to
 * the studio's story. Phone rows alternate sides. Low outlined flowers grow along the foot
 * (specs/030-home-depth-motion research R7); the drawings themselves stand still (FR-040).
 */
export async function StudioSteps() {
  const t = await getTranslations("home.steps");
  const format = await getFormatter();
  return (
    <section data-slot="home-steps" aria-labelledby="home-steps-title" data-garden-area="" className="skip-offscreen relative isolate overflow-x-clip lg:z-1 bg-background [--section-height:1200px]">
      <DrawnGarden
        layer="wall"
        className="-z-1 h-[170px] lg:h-[260px]"
        seed={11}
        kinds={["cosmos", "spike", "daisy", "sprig", "grass", "tulip", "blossom"]}
        phone={{ density: 3.2, size: 0.85, tall: [96, 30] }}
        desktop={{ density: 1.9, size: 1.15, tall: [128, 40] }}
        open={0.5}
        push={0.36}
        reach={170}
        startAt={0.15}
      />
      <div className="page-wrap pt-[52px] pb-[150px] lg:pt-[88px]">
        <SectionHeading
          id="home-steps-title"
          title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
          body={t("body")}
          action={
            <ButtonLink href="/about" variant="outline">
              {t("cta")}
            </ButtonLink>
          }
        />
        {/* On tablets the rows keep to a column, so each drawing stays beside its words. */}
        <div className="relative mx-auto mt-9 max-w-[560px] [--thread-height:min(230px,calc((100vw-224px)*0.191))] lg:mt-16 lg:max-w-none">
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 358 704"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 size-full overflow-visible lg:hidden rtl:-scale-x-100"
          >
            <path d={PHONE_THREAD} vectorEffect="non-scaling-stroke" className="dotted-thread" />
          </svg>
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="-64 0 1440 230"
            preserveAspectRatio="none"
            className="pointer-events-none absolute start-[-64px] top-0 hidden h-(--thread-height) overflow-visible w-[calc(100%+128px)] lg:block rtl:-scale-x-100"
          >
            <path d={DESKTOP_THREAD} vectorEffect="non-scaling-stroke" className="dotted-thread" />
          </svg>
          <DesktopThreadToCard />
          <ol className="lg:grid lg:grid-cols-4 lg:gap-8">
            {STEPS.map(({ id, drawing }, index) => (
              <li
                key={id}
                className="relative grid min-h-44 grid-cols-2 items-center gap-4 lg:block lg:min-h-0"
              >
                {/* On phones the drawing sits on a sage oval, on the end side of every second row. */}
                <div className={cn("flex justify-center lg:justify-start", index % 2 === 1 && "order-last")}>
                  <div className="w-[168px] max-w-full rounded-[50%] bg-accent px-1 py-[6px] lg:-ms-2 lg:w-[300px] lg:rounded-none lg:bg-transparent lg:p-0">
                    {drawing}
                  </div>
                </div>
                <div>
                  {/* The list already numbers the steps for assistive tech. */}
                  <p
                    aria-hidden="true"
                    className="font-display text-sm leading-[1.3] font-light text-primary lg:mt-6 lg:text-base lg:leading-[1.2] [&:lang(en)]:tracking-[-0.025em]"
                  >
                    {formatStepNumber(format, index)}
                  </p>
                  <h3 className="mt-1 text-xl leading-[1.25] font-normal lg:mt-[6px] lg:text-2xl [&:lang(ar)]:leading-[1.3]">
                    {t(`items.${id}.title`)}
                  </h3>
                  <p className={cn(
                      "mt-[6px] text-[15px] leading-normal text-muted-foreground lg:mt-2 lg:text-base lg:leading-[1.55]",
                      // The thread to the envelope passes beside the last one.
                      index === STEPS.length - 1 ? "lg:max-w-[21ch]" : "lg:max-w-[26ch]",
                    )}>
                    {t(`items.${id}.body`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-8 flex justify-center lg:hidden">
          <ButtonLink href="/about" variant="outline" className="fit-button">
            {t("cta")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
