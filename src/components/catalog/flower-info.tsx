import { HourglassIcon, LeafIcon, WindIcon, type LucideIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { lifespanMessage } from "@/lib/catalog/lifespan";
import type { FlowerInfoView } from "@/lib/catalog/localize";
import type { ScentLevelValue } from "@/lib/catalog/product-schema";
import { formatStepNumber } from "@/lib/locale-format";
import { cn } from "@/lib/utils";

const SCENT_KEYS = {
  NONE: "none",
  LIGHT: "light",
  MEDIUM: "medium",
  STRONG: "strong",
} as const satisfies Record<ScentLevelValue, string>;

const CARD = "rounded-lg bg-paper p-5";
const BIG_WORDS = "mt-[2px] font-display text-[26px] leading-[1.2] font-light [&:lang(en)]:tracking-[-0.025em]";

/** One short fact on its card. A `dl` group may only hold `dt` and `dd`, so the icon sits in the `dt`. */
function Fact({ icon: Icon, term, big = false, children }: { icon: LucideIcon; term: string; big?: boolean; children: ReactNode }) {
  return (
    <div className={CARD}>
      <dt className="label-text text-muted-foreground">
        <Icon aria-hidden="true" strokeWidth={1.25} className="mb-[14px] block size-[26px] text-primary" />
        {term}
      </dt>
      <dd className={cn("break-words", big ? BIG_WORDS : "mt-[6px] text-[15px] leading-[1.55]")}>{children}</dd>
    </div>
  );
}

/**
 * The four flower facts, always in the same order (specs/004-product-catalog US3, FR-022 to FR-027;
 * 026 FR-025, board `ShopProduct` .fi): scent, how long it lasts and meaning as three cards, then
 * the care steps, numbered, on the sage ground.
 */
export async function FlowerInfo({ info }: { info: FlowerInfoView }) {
  const [t, format] = await Promise.all([getTranslations("flowerInfo"), getFormatter()]);
  const lifespan = lifespanMessage(info.lifespan.min, info.lifespan.max, info.lifespan.unit);

  return (
    <section
      data-slot="flower-info"
      aria-labelledby="flower-info-heading"
      className="skip-offscreen bg-accent [--section-height:1000px]"
    >
      <div className="page-wrap pt-16 pb-[72px]">
        <h2 id="flower-info-heading" className="type-h2">
          {t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
        </h2>
        <dl className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
          <Fact icon={WindIcon} term={t("scentLabel")} big>
            {t(`scent.${SCENT_KEYS[info.scentLevel]}`)}
          </Fact>
          <Fact icon={HourglassIcon} term={t("lifespanLabel")} big>
            {lifespan.key.startsWith("lifespan.single")
              ? t(lifespan.key as "lifespan.single.day", lifespan.values as { count: number; n: string })
              : t(lifespan.key as "lifespan.range.day", lifespan.values as { count: number; min: string; max: string })}
          </Fact>
          <Fact icon={LeafIcon} term={t("meaningLabel")}>
            {info.meaning}
          </Fact>
          <div className={cn(CARD, "lg:col-span-3")}>
            <dt className="font-display text-[22px] leading-[1.3] font-normal [&:lang(en)]:tracking-[-0.025em]">
              {t("careLabel")}
            </dt>
            <dd className="mt-3">
              <ol data-slot="care-steps">
                {info.careTips.map((tip, index) => (
                  <li
                    key={tip}
                    className="grid grid-cols-[36px_minmax(0,1fr)] gap-2 border-t border-pomegranate/[.12] py-[14px] text-[15px] leading-[1.5]"
                  >
                    {/* The list itself is read as numbered. */}
                    <span aria-hidden="true" className="font-display text-base font-light text-primary tabular-nums">
                      {formatStepNumber(format, index)}
                    </span>
                    <span className="break-words">{tip}</span>
                  </li>
                ))}
              </ol>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
