import Image, { type StaticImageData } from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import journeyArrange from "@/assets/images/about/journey-arrange.jpg";
import journeyCard from "@/assets/images/about/journey-fresh.jpg";
import journeyDeliver from "@/assets/images/about/journey-deliver.jpg";
import journeySource from "@/assets/images/about/journey-source.jpg";
import { SectionHeading } from "@/components/home/section-heading";
import { formatStepNumber } from "@/lib/locale-format";
import { softPlaceholder } from "@/lib/soft-placeholder";

type StepId = "source" | "arrange" | "card" | "deliver";

const STEPS: readonly { id: StepId; image: StaticImageData }[] = [
  { id: "source", image: journeySource },
  { id: "arrange", image: journeyArrange },
  { id: "card", image: journeyCard },
  { id: "deliver", image: journeyDeliver },
];

/** The dotted thread that passes behind the four photos on desktop. */
const THREAD = "M -64 20 C 160 -10, 300 50, 492 20 S 820 -10, 984 20 S 1250 50, 1376 18";

/**
 * "From the market to their door" on the About page (specs/025-home-and-story FR-021, board
 * `StoryAbout`): the four steps, each with its photo, number, title and text together. One step a
 * row on phones, two once the column has 600 px, four on desktop with the dotted rose thread
 * running behind the photos. Each photo drifts a little closer on hover.
 */
export async function AboutJourney() {
  const t = await getTranslations("about.journey");
  const format = await getFormatter();
  return (
    <section data-slot="about-journey" aria-labelledby="about-journey-title" className="overflow-x-clip">
      <div className="page-wrap pt-[88px] pb-24">
        <SectionHeading
          id="about-journey-title"
          size="story"
          title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
          body={t("body")}
        />
        <div className="relative mt-10 lg:mt-16">
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 1312 40"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 top-[30px] hidden h-10 w-full overflow-visible lg:block rtl:-scale-x-100"
          >
            <path d={THREAD} vectorEffect="non-scaling-stroke" className="dotted-thread" />
          </svg>
          <ol className="grid grid-cols-[repeat(auto-fill,minmax(clamp(47%,(600px-100%)*999,100%),1fr))] gap-x-4 gap-y-12 pt-12 lg:grid-cols-4 lg:gap-6">
            {STEPS.map(({ id, image }, index) => (
              <li key={id} className="group relative flex min-w-0 flex-col gap-[6px]">
                <div className="relative isolate mb-3 aspect-[4/5] overflow-hidden rounded-lg bg-photo-ground">
                  <Image
                    src={image}
                    alt={t(`steps.${id}.alt`)}
                    fill
                    sizes="(min-width: 1440px) 310px, (min-width: 1024px) 25vw, (min-width: 632px) 50vw, 100vw"
                    placeholder={softPlaceholder(image)}
                    className="object-cover photo-zoom"
                  />
                </div>
                {/* The list already numbers the steps for assistive tech. */}
                <p aria-hidden="true" className="font-display text-base font-light text-primary [&:lang(en)]:tracking-[-0.025em]">
                  {formatStepNumber(format, index)}
                </p>
                <h3 className="type-h3">{t(`steps.${id}.title`)}</h3>
                <p className="text-base text-muted-foreground">{t(`steps.${id}.body`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
