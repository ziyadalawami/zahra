import type { ReactNode } from "react";

type AdminPageHeaderProps = {
  title: string;
  description?: string;
  /** Buttons or links beside the heading, e.g. "Add product". */
  actions?: ReactNode;
};

/**
 * Heading block of every admin page (specs/008-admin-panel contracts/ui-admin.md). The heading
 * uses the display face one step under the storefront's page heading
 * (redesign 2026-11-25): the panel is a working tool, so its tables keep the room.
 */
export function AdminPageHeader({ title, description, actions }: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 flex-col gap-2">
        <h1 className="text-4xl leading-[1.05] break-words text-foreground sm:text-5xl [&:lang(ar)]:text-3xl [&:lang(ar)]:leading-[1.4] sm:[&:lang(ar)]:text-4xl">{title}</h1>
        {description ? <p className="text-muted-foreground break-words">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-3">{actions}</div> : null}
    </div>
  );
}
