import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A panel's heading, also where the panel is drawn by hand. */
export const ADMIN_PANEL_HEADING_CLASSES = "text-[22px] leading-[1.2] break-words text-ink [&:lang(ar)]:leading-[1.4]";

/** Panels in two columns, 7 to 5, from 1024 px. */
export const ADMIN_COLUMNS = "grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-5";

type AdminPanelProps = {
  /** The heading's id, which names the section. */
  id: string;
  title: ReactNode;
  /** A line under the heading. */
  line?: ReactNode;
  /** Beside the heading, at the end: a switch, a label. */
  aside?: ReactNode;
  slot?: string;
  className?: string;
  children: ReactNode;
};

/** A section on a card with its heading (specs/029-admin-pages research R5, boards `.cardp`, `.fsec`). */
export function AdminPanel({ id, title, line, aside, slot, className, children }: AdminPanelProps) {
  return (
    <section aria-labelledby={id} data-slot={slot} className={cn("panel flex min-w-0 flex-col gap-[18px] p-5 lg:p-7", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 id={id} className={cn(ADMIN_PANEL_HEADING_CLASSES, "min-w-0")}>
          {title}
        </h2>
        {aside}
        {line ? <p className="w-full text-[13px] leading-[1.45] text-muted-foreground">{line}</p> : null}
      </div>
      {children}
    </section>
  );
}
