import { StarIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { FieldError } from "@/components/checkout/field-parts";
import { MAX_RATING } from "@/lib/reviews/review-rules";

type RatingInputProps = {
  defaultValue: number | null;
  error: string | null;
  id?: string;
};

/**
 * The 1–5 star choice (specs/017-product-reviews FR-004, 028 research R11, boards `.star-pick`): a
 * fieldset of five native radios in reading order, so it works with the keyboard and without
 * JavaScript. Each star is a 48 px label with a screen-reader name ("3 stars"); the fill follows the
 * checked radio through CSS in globals.css. On the narrowest phones the gaps close first.
 */
export function RatingInput({ defaultValue, error, id = "review-rating" }: RatingInputProps) {
  const t = useTranslations("reviews");
  const errorId = `${id}-error`;
  return (
    <fieldset
      id={id}
      tabIndex={-1}
      data-slot="rating-input"
      aria-describedby={error ? errorId : undefined}
      className="flex min-w-0 flex-col gap-2"
    >
      <legend className="mb-[10px] font-display text-[22px] leading-[1.55]">{t("form.ratingLegend")}</legend>
      <div className="flex w-full max-w-[264px] justify-between">
        {Array.from({ length: MAX_RATING }, (_, index) => index + 1).map((value) => (
          <label
            key={value}
            style={{ "--n": value - 1 } as CSSProperties}
            className="relative grid size-12 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors duration-150 hover:text-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
          >
            <input type="radio" name="rating" value={value} defaultChecked={defaultValue === value} className="sr-only" />
            <StarIcon data-slot="rating-star" aria-hidden="true" strokeWidth={1.25} className="size-8" />
            <span className="sr-only">{t("stars.option", { count: value })}</span>
          </label>
        ))}
      </div>
      <FieldError id={errorId} error={error} />
    </fieldset>
  );
}
