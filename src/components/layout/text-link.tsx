import type { ComponentProps, ReactNode } from "react";
import { LinkStem } from "@/components/brand/link-stem";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type TextLinkProps = Omit<ComponentProps<typeof Link>, "children"> & {
  children: ReactNode;
  /**
   * `single`: a link on its own line ("See all", "Track your order"): the text face at 16 px
   * medium with the Z3 stem. `inline`: a link inside a sentence, with the straight underline.
   */
  kind: "single" | "inline";
};

/**
 * Text links outside the header and footer (specs/024-brand-foundation research R8, FR-012,
 * FR-013, FR-016). Both kinds reach a 44 px tap area without changing how they look.
 */
export function TextLink({ kind, className, children, ...props }: TextLinkProps) {
  if (kind === "inline") {
    return (
      <Link {...props} className={cn("text-link-inline", className)}>
        {children}
      </Link>
    );
  }
  return (
    <Link {...props} data-tone="single" className={cn("link-z3", className)}>
      {children}
      <LinkStem />
    </Link>
  );
}
