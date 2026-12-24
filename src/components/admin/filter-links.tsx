import type { ComponentProps, ReactNode } from "react";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { CURRENT_LINK_CHIP_CLASSES, LINK_CHIP_CLASSES } from "@/components/ui/chip";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export type FilterLink = {
  key: string;
  /** Carries the other filters and no page number, so a choice starts at the first page. */
  href: ComponentProps<typeof Link>["href"];
  label: ReactNode;
  current: boolean;
};

/**
 * A row of choices that are links (specs/029-admin-pages research R6, boards `.chipset`): a status,
 * a sort order, a period. They work without JavaScript and the choice stays in the address.
 */
export function FilterLinks({
  label,
  linkSlot,
  links,
  className,
}: {
  /** Names the group for screen readers. */
  label: string;
  linkSlot?: string;
  links: readonly FilterLink[];
  className?: string;
}) {
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex flex-wrap gap-2">
        {links.map(({ key, href, label: text, current }) => (
          <li key={key} className="max-w-full">
            <Link
              href={href}
              scroll={false}
              aria-current={current ? "page" : undefined}
              data-slot={linkSlot}
              data-value={key}
              className={current ? CURRENT_LINK_CHIP_CLASSES : cn(LINK_CHIP_CLASSES, "hover:border-ink")}
            >
              <span className="truncate">{text}</span>
              <PendingLinkIndicator />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
