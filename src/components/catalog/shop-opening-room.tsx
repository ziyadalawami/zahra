import { Fragment } from "react";
import { getTranslations } from "next-intl/server";
import type { CategoryView } from "@/lib/catalog/localize";

/** The words after each category's name in its heading (specs/026-shop-and-product contracts/text.md). */
const CATEGORY_HEADING_KEYS: Partial<Record<string, "bouquets" | "singleFlowers" | "plants" | "giftBoxes">> = {
  bouquets: "bouquets",
  "single-flowers": "singleFlowers",
  plants: "plants",
  "gift-boxes": "giftBoxes",
};

type HeadingPart = { text: string; accent: boolean };

/** The heading and intro of the shop (`null`) or of one category. */
export async function shopOpeningWords(category: CategoryView | null): Promise<{ heading: HeadingPart[]; intro: string }> {
  const t = await getTranslations("shop");
  // The accent word comes back between two marks, so its text can be used in an attribute too.
  const em = (chunks: string) => `\n${chunks}\n`;
  const key = category ? CATEGORY_HEADING_KEYS[category.slug] : undefined;
  const heading = !category
    ? t.markup("heading", { em })
    : key
      ? t.markup(`categoryHeadings.${key}`, { category: category.name, em })
      : // A category staff add later has no words of its own, so its name stands alone.
        category.name;
  return {
    heading: heading.split("\n").map((text, index) => ({ text, accent: index % 2 === 1 })),
    intro: category ? t("categoryDescription", { category: category.name }) : t("intro"),
  };
}

export function ShopHeading({ parts }: { parts: readonly HeadingPart[] }) {
  return parts.map(({ text, accent }, index) => (accent ? <em key={index}>{text}</em> : <Fragment key={index}>{text}</Fragment>));
}

const DRAWN = "before:content-[attr(data-text)]";

/**
 * Unseen copies of every shop page's opening words, for `PageOpening`'s `room`: the opening is as
 * tall as its tallest page, so the category tabs stay where they are when one is pressed. The words
 * are drawn by CSS, so they are in the page's text only once.
 * A heading counts for two lines at most, so one very long name can't leave every other page empty
 * above its tabs.
 * From `lg` the intro always gets two lines: in Arabic one of them wraps only once its font arrives.
 */
export async function ShopOpeningRoom({ categories }: { categories: readonly CategoryView[] }) {
  const pages = await Promise.all([null, ...categories].map(shopOpeningWords));
  return pages.map(({ heading, intro }, index) => (
    // The shop itself (the first) has no path of links; a category's is one 20px line and its gap.
    <div key={index} className={index > 0 ? "pt-[38px]" : undefined}>
      <div className="type-h1 max-h-[2lh] overflow-hidden break-words [&:lang(ar)]:leading-[1.3]">
        {heading.map(({ text, accent }, part) =>
          accent ? <em key={part} data-text={text} className={DRAWN} /> : <span key={part} data-text={text} className={DRAWN} />,
        )}
      </div>
      <p data-text={intro} className={`type-lead mt-[14px] max-w-[560px] break-words lg:min-h-[2lh] ${DRAWN}`} />
    </div>
  ));
}
