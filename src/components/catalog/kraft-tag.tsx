import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type KraftTagProps = {
  /** `small` on product cards. */
  size?: "normal" | "small";
  /** Shows "Sold out" on the dark tag in place of the children. */
  soldOut?: boolean;
  /** The price (`Price`). */
  children?: ReactNode;
  className?: string;
};

/**
 * The kraft price tag (specs/024-brand-foundation contracts/pieces.md "Kraft tag", kit `.kt`): a
 * paper label with a punched dot at its start, square-ish at the start and rounder at the end.
 * Sold out, it turns ink with a gold dot and says so. The dot and the shadow are in globals.css
 * ("Kraft tag").
 */
export function KraftTag({ size = "normal", soldOut = false, children, className }: KraftTagProps) {
  const t = useTranslations("catalog");
  return (
    <span
      data-slot="kraft-tag"
      data-size={size}
      data-sold-out={soldOut || undefined}
      className={cn(
        "relative inline-flex flex-col gap-[2px] rounded-s-[3px] rounded-e-[6px]",
        soldOut ? "bg-ink text-paper" : "bg-kraft text-pomegranate",
        size === "small" ? "py-[5px] ps-[20px] pe-[10px] text-[13px] font-medium" : "py-[10px] ps-[26px] pe-[14px]",
        className,
      )}
    >
      {soldOut ? t("soldOut") : children}
    </span>
  );
}
