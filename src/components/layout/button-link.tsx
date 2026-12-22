import { ArrowRightIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type ButtonLinkProps = {
  href: ComponentProps<typeof Link>["href"];
  variant?: ComponentProps<typeof Button>["variant"];
  /** The arrow after the words (boards: 18 px, 1.5 stroke). It nudges toward the end on hover. */
  arrow?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * A link that looks like a button, with the boards' arrow and the pending bar while its page
 * loads: the main and "see all" links of the home and story pages (specs/025-home-and-story).
 */
export function ButtonLink({ href, variant, arrow = true, className, children }: ButtonLinkProps) {
  return (
    <Button asChild variant={variant} className={cn("group/button-link relative", className)}>
      <Link href={href}>
        {children}
        {arrow ? (
          <ArrowRightIcon
            aria-hidden="true"
            strokeWidth={1.5}
            className="size-[18px] transition-transform duration-200 group-hover/button-link:translate-x-1 rtl:-scale-x-100 rtl:group-hover/button-link:-translate-x-1"
          />
        ) : null}
        <PendingLinkIndicator />
      </Link>
    </Button>
  );
}
