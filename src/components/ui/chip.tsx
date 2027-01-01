import type { ComponentProps, ReactNode } from "react";
import { ColorSwatch } from "@/components/catalog/color-swatch";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import type { ColorKey } from "@/lib/catalog/colors";
import { cn } from "@/lib/utils";

/**
 * The boards' chip (specs/026-shop-and-product contracts/sections.md, `.chip`): 40 px high with
 * 8 px corners, and a tap area of 44 px; words too long for the screen take a second line. `ChipLink` goes somewhere (an occasion, a search);
 * `ChipCheckbox` is a real checkbox drawn as a chip, so it works without JavaScript, and turns rose
 * when chosen; `ChipRadio` is the same for one choice of a few. Labels come in as props.
 */
const CHIP_CLASSES =
  "relative inline-flex min-h-10 max-w-full items-center gap-2 rounded-md border border-pomegranate/[.22] bg-card px-[14px] py-1 text-sm text-ink transition-colors duration-150";

/** A chip that is a link: its tap area is drawn by `::after`. The shop's removable chips use it too. */
export const LINK_CHIP_CLASSES = cn(
  CHIP_CLASSES,
  "no-underline after:absolute after:inset-x-0 after:-inset-y-[3px] after:content-['']",
);

/** The chosen one among link chips. */
export const CURRENT_LINK_CHIP_CLASSES = cn(LINK_CHIP_CLASSES, "border-primary bg-primary text-primary-foreground");

function ChipSwatch({ color }: { color: ColorKey }) {
  return <ColorSwatch color={color} className="size-[14px] border-0 inset-ring inset-ring-ink/[.18]" />;
}

type ChipLinkProps = {
  href: ComponentProps<typeof Link>["href"];
  onClick?: ComponentProps<typeof Link>["onClick"];
  children: ReactNode;
};

export function ChipLink({ href, onClick, children }: ChipLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      data-slot="chip"
      className={cn(LINK_CHIP_CLASSES, "hover:border-ink")}
    >
      <span className="min-w-0 wrap-anywhere">{children}</span>
      <PendingLinkIndicator />
    </Link>
  );
}

type ChipCheckboxProps = Omit<ComponentProps<"input">, "type" | "className" | "color" | "children"> & {
  id: string;
  color?: ColorKey;
  children: ReactNode;
};

export function ChipCheckbox(props: ChipCheckboxProps) {
  return <ChipInput type="checkbox" {...props} />;
}

/** One choice of a few, drawn as a chip: a native radio (specs/029-admin-pages research R10). */
export function ChipRadio(props: ChipCheckboxProps) {
  return <ChipInput type="radio" {...props} />;
}

function ChipInput({ id, type, color, children, ...input }: ChipCheckboxProps & { type: "checkbox" | "radio" }) {
  return (
    <label
      htmlFor={id}
      data-slot="chip"
      className={cn(
        CHIP_CLASSES,
        "cursor-pointer hover:border-ink has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
      )}
    >
      {/* The input itself covers the chip and a little above and below it, unseen. */}
      <input id={id} type={type} {...input} className="absolute inset-x-0 -inset-y-[3px] h-[calc(100%+6px)] w-full cursor-pointer opacity-0" />
      {color ? <ChipSwatch color={color} /> : null}
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </label>
  );
}
