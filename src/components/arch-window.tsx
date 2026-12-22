import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ArchWindowPan } from "./arch-window-pan";

type ArchWindowProps = {
  /** The photo, or photos stacked on top of each other (the home page's occasion index). */
  children: ReactNode;
  /** Placement and width of the window in its grid. */
  className?: string;
  /** Hide the window from assistive technology when its photos only repeat what is beside it. */
  decorative?: boolean;
};

/**
 * The arched window (specs/025-home-and-story research R6, boards `Final` and `StoryContact`): a
 * 4:5 frame rounded at the top with 8 px corners at the foot. The home page's occasions and the
 * Contact page's opening both use it, so they look and move the same: the photo pans a little as
 * the pointer moves over the section (`ArchWindowPan`, CSS in globals.css under "arch window").
 */
export function ArchWindow({ children, className, decorative = false }: ArchWindowProps) {
  return (
    <div
      aria-hidden={decorative || undefined}
      data-slot="arch-window"
      className={cn("relative isolate aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-lg bg-photo-ground", className)}
    >
      <ArchWindowPan className="arch-window-pan absolute inset-0">{children}</ArchWindowPan>
    </div>
  );
}
