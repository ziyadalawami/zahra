import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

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
 * Contact page's opening both use it, so they look the same. The photo holds still: it followed the
 * pointer until the owner dropped that (2027-01-01), as on the hero.
 */
export function ArchWindow({ children, className, decorative = false }: ArchWindowProps) {
  return (
    <div
      aria-hidden={decorative || undefined}
      data-slot="arch-window"
      className={cn("relative isolate aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-lg bg-photo-ground", className)}
    >
      {children}
    </div>
  );
}
