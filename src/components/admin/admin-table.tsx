"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type AdminTableProps = {
  /** Names the table, and its frame while that scrolls. */
  label: string;
  /** Inside a panel: without a card of its own, a little wider than the text. */
  bare?: boolean;
  /** Shown on phones too, where it scrolls inside its frame. */
  everyWidth?: boolean;
  /** `<thead>` and `<tbody>`. */
  children: ReactNode;
};

/**
 * The lists' table (specs/029-admin-pages research R5, boards `.tw`, `.tbl`), from 1024 px; phones
 * get `AdminCard`s. A table wider than its frame scrolls inside it, and only then does the frame
 * take the keyboard's focus, so there is no empty stop on a table that fits.
 */
export function AdminTable({ label, bare = false, everyWidth = false, children }: AdminTableProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(() => setScrolls(frame.scrollWidth > frame.clientWidth + 1));
    observer.observe(frame);
    if (frame.firstElementChild) observer.observe(frame.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={frameRef}
      {...(scrolls ? { role: "region", tabIndex: 0, "aria-label": label } : {})}
      className={cn("overflow-x-auto", everyWidth ? null : "hidden lg:block", bare ? "-mx-2" : "panel")}
    >
      <table
        className={cn(
          "w-full border-collapse text-start text-[15px]",
          "[&_thead_th]:border-b [&_thead_th]:border-pomegranate/[.14] [&_thead_th]:px-4 [&_thead_th]:py-3 [&_thead_th]:text-start [&_thead_th]:text-[13px] [&_thead_th]:font-medium [&_thead_th]:whitespace-nowrap [&_thead_th]:text-muted-foreground",
          "[&_tbody_th]:border-b [&_tbody_th]:border-pomegranate/10 [&_tbody_th]:px-4 [&_tbody_th]:py-[14px] [&_tbody_th]:text-start [&_tbody_th]:font-normal",
          "[&_td]:border-b [&_td]:border-pomegranate/10 [&_td]:px-4 [&_td]:py-[14px] [&_tbody_tr:last-child_td]:border-b-0 [&_tbody_tr:last-child_th]:border-b-0 [&_tbody_tr]:hover:bg-kraft-light/35",
          // A panel is narrow: the text lines up with its heading and every column has room.
          bare ? "[&_thead_th]:px-2 [&_tbody_th]:px-2 [&_td]:px-2" : null,
        )}
      >
        <caption className="sr-only">{label}</caption>
        {children}
      </table>
    </div>
  );
}
