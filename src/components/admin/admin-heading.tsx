import { ArrowLeftIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";

type AdminHeadingProps = {
  /** The page's one heading; an `<em>` in it is the accent word. */
  title: ReactNode;
  /** One line under the heading. */
  line?: ReactNode;
  /** The list this page belongs to, above the heading. */
  back?: { href: ComponentProps<typeof Link>["href"]; label: string };
  /** Status labels under the heading, at the end from 1024 px, a step larger than in the lists. */
  labels?: ReactNode;
  /** The page's main action, at the end from 1024 px. */
  actions?: ReactNode;
};

/** The top of every admin page (specs/029-admin-pages FR-017, boards `.ad-head`). */
export function AdminHeading({ title, line, back, labels, actions }: AdminHeadingProps) {
  return (
    <div data-slot="admin-heading" className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {back ? (
          <Link
            href={back.href}
            className="relative mb-3 flex w-fit items-center gap-[6px] text-[13px] text-muted-foreground no-underline underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] hover:underline"
          >
            <ArrowLeftIcon aria-hidden="true" strokeWidth={1.25} className="size-4 rtl:-scale-x-100" />
            {back.label}
            <PendingLinkIndicator under />
          </Link>
        ) : null}
        <h1 className="text-[34px] leading-[1.1] break-words text-ink lg:text-[44px] [&:lang(ar)]:leading-[1.35]">{title}</h1>
        {line ? <p className="mt-2 max-w-[560px] break-words text-muted-foreground">{line}</p> : null}
      </div>
      {labels ? <div className="flex shrink-0 flex-wrap gap-2 [&_[data-slot]]:h-8 [&_[data-slot]]:text-sm">{labels}</div> : null}
      {actions ? <div className="flex shrink-0 flex-wrap gap-[10px]">{actions}</div> : null}
    </div>
  );
}
