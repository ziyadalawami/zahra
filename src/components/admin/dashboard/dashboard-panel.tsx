import type { ReactNode } from "react";

type DashboardPanelProps = {
  slot: string;
  title: string;
  /** What the panel counts, under its heading. */
  note: string;
  /** Beside the heading, at the end. */
  aside?: ReactNode;
  children: ReactNode;
};

/**
 * One dashboard panel (specs/029-admin-pages, board `AdminDashboard` `.cardp`). Not named by an id,
 * because the style guide shows several of each on one page.
 */
export function DashboardPanel({ slot, title, note, aside, children }: DashboardPanelProps) {
  return (
    <section aria-label={title} data-slot={slot} className="panel min-w-0 p-5 lg:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-[22px] leading-[1.2] break-words text-ink [&:lang(ar)]:leading-[1.4]">{title}</h2>
        {aside}
      </div>
      <p className="mt-1 text-[13px] leading-[1.45] text-muted-foreground">{note}</p>
      {children}
    </section>
  );
}

/** A row in a dashboard panel (board `.lrow`). */
export const DASHBOARD_ROW_CLASSES = "flex items-center gap-3 border-b border-pomegranate/10 py-3 last:border-b-0";
