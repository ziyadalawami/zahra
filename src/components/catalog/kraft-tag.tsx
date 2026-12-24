import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The small tag's sides and type. The card's basket stands after an unseen copy of it (`CardAddForm`). */
export const SMALL_TAG_CLASSES = "ps-[20px] pe-[10px] text-[13px] font-medium";

type KraftTagProps = {
  /**
   * `small` on product cards; `growing` is small on phones and normal from `lg` (home picks);
   * `large` holds the order number (027).
   */
  size?: "normal" | "small" | "growing" | "large";
  /** Shows "Sold out" on the dark tag in place of the children. */
  soldOut?: boolean;
  /** Leaves a tear-off end after a dashed line, where the card's basket button lies (`CardAddForm`). */
  stub?: boolean;
  /** The price (`Price`). */
  children?: ReactNode;
  /** The product's name above the price, from `lg` only (home picks); kept when sold out. */
  name?: string;
  className?: string;
};

/**
 * The kraft price tag (specs/024-brand-foundation contracts/pieces.md "Kraft tag", kit `.kt`): a
 * paper label with a punched dot at its start, square-ish at the start and rounder at the end.
 * Sold out, it turns ink with a gold dot and says so. The dot and the shadow are in globals.css
 * ("Kraft tag").
 */
export function KraftTag({ size = "normal", soldOut = false, stub = false, children, name, className }: KraftTagProps) {
  const t = useTranslations("catalog");
  return (
    <span
      data-slot="kraft-tag"
      data-size={size}
      data-sold-out={soldOut || undefined}
      data-stub={stub || undefined}
      className={cn(
        "relative inline-flex flex-col gap-[2px] rounded-s-[3px] rounded-e-[6px]",
        soldOut ? "bg-ink text-paper" : "bg-kraft text-pomegranate",
        size === "normal"
          ? "py-[10px] ps-[26px] pe-[14px]"
          : size === "large"
            ? "py-4 ps-[38px] pe-[22px]"
            : cn("py-[5px]", SMALL_TAG_CLASSES),
        size === "growing" && "lg:py-[10px] lg:ps-[26px] lg:pe-[14px] lg:text-sm",
        stub && "h-9 justify-center pe-[54px]",
        className,
      )}
    >
      {name ? (
        <span className="hidden font-display text-xl leading-tight font-normal break-words lg:block [&:lang(en)]:tracking-[-0.01em]">{name}</span>
      ) : null}
      {soldOut ? t("soldOut") : children}
    </span>
  );
}
