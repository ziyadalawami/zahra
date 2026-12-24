import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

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
        <h2 id={id} className="min-w-0 text-[22px] leading-[1.2] break-words text-ink [&:lang(ar)]:leading-[1.4]">
          {title}
        </h2>
        {aside}
        {line ? <p className="w-full text-[13px] leading-[1.45] text-muted-foreground">{line}</p> : null}
      </div>
      {children}
    </section>
  );
}
