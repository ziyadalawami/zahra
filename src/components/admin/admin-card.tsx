import type { ComponentProps, ReactNode } from "react";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** The phone's list of cards (boards `.mlist`), below 1024 px; `AdminTable` takes over from there. */
export function AdminCardList({ label, children }: { label: string; children: ReactNode }) {
  return (
    <ul aria-label={label} className="flex flex-col gap-2 lg:hidden">
      {children}
    </ul>
  );
}

/** One entry on a phone (specs/029-admin-pages research R5, boards `.mrow`): the whole card is its link. */
export function AdminCard({
  href,
  className,
  children,
}: {
  href: ComponentProps<typeof Link>["href"];
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={cn("panel relative block p-4 text-ink no-underline", ADMIN_LIFT_CLASSES, className)}>
      {children}
      <PendingLinkIndicator />
    </Link>
  );
}

/** The small lift of a card or row that is a link. */
export const ADMIN_LIFT_CLASSES =
  "[transition:translate_180ms_var(--ease-out),box-shadow_180ms_ease] hover:-translate-y-px hover:shadow-[0_8px_20px_-14px_rgb(58_30_36/0.4)] motion-reduce:hover:translate-y-0";
