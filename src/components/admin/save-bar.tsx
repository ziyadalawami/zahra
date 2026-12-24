import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The buttons at the end of a form page (specs/029-admin-pages research R10, boards `.savebar`).
 * Given in the desktop's reading order: Delete, Cancel, then the main button at the end. On a phone
 * they stand under each other at full width with the main button first. A child marked
 * `SAVE_BAR_ROW` (a question, a message) takes its own full row above the buttons.
 */
export function SaveBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      data-slot="save-bar"
      className={cn(
        "mt-2 flex flex-col-reverse gap-[10px] border-t border-pomegranate/[.12] pt-[14px] lg:flex-row lg:flex-wrap lg:items-center lg:justify-end lg:pt-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** A full row above the buttons; in the phone's reversed column, last is on top. */
export const SAVE_BAR_ROW = "order-last mb-2 w-full lg:order-none";
