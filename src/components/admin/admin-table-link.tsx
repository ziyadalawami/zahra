import type { ComponentProps, ReactNode } from "react";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** A link in a table or a row (boards `.tbl a`): the text's colour, underlined on hover, 44 px to tap. */
export function AdminTableLink({
  href,
  label,
  className,
  children,
}: {
  href: ComponentProps<typeof Link>["href"];
  /** A fuller name for screen readers. */
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cn(
        "relative inline-block font-medium text-ink underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-[11px] after:content-[''] hover:underline",
        className,
      )}
    >
      {children}
      <PendingLinkIndicator under />
    </Link>
  );
}
