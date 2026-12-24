import { DOT_BEFORE } from "@/components/ui/dot-before";
import type { ReactNode } from "react";

export type AdminHistoryItem = {
  id: string;
  title: ReactNode;
  /** When it happened: machine readable, and as shown. */
  at: Date;
  time: string;
  /** Who did it; left out when nobody did. */
  by?: ReactNode;
};

/** What happened, in time order (specs/029-admin-pages research R8, boards `.hist`): a dot each on a dotted line. */
export function AdminHistory({ items, slot }: { items: readonly AdminHistoryItem[]; slot?: string }) {
  return (
    <ol
      data-slot={slot}
      className="relative ps-[22px] before:absolute before:start-[5px] before:inset-y-2 before:border-s-2 before:border-dotted before:border-primary/55 before:content-['']"
    >
      {items.map((item) => (
        <li
          key={item.id}
          className="relative pb-4 last:pb-0 before:absolute before:-start-[22px] before:top-[6px] before:size-3 before:rounded-full before:bg-primary before:shadow-[0_0_0_3px_var(--card)] before:content-['']"
        >
          <p className="font-medium break-words text-ink">{item.title}</p>
          <p className="label-text break-words text-muted-foreground">
            <time dateTime={item.at.toISOString()}>{item.time}</time>
            {item.by ? <span className={DOT_BEFORE}>{item.by}</span> : null}
          </p>
        </li>
      ))}
    </ol>
  );
}
