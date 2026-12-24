import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  id: string;
  /** May hold an `<em>` accent word (rose on light grounds, gold on dark). */
  title: ReactNode;
  body?: ReactNode;
  /** For a line that needs more room than the usual measure. */
  bodyClassName?: string;
  /** The boards' heading sizes: home sections 32/52 px, story pages 32/48 px. */
  size?: "home" | "story";
  align?: "start" | "center";
  /** Beside the heading from `lg` only; on phones the section shows it below its content. */
  action?: ReactNode;
};

/**
 * The heading block of a home or story page section (specs/025-home-and-story, boards `Final` and
 * `StoryAbout`): the light title, an optional line of text and an optional button at the end side
 * on desktop. In Arabic the title's lines sit further apart (board `ArHome`).
 */
export function SectionHeading({ id, title, body, bodyClassName, size = "home", align = "start", action }: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div className={cn(action && "lg:flex lg:items-end lg:justify-between lg:gap-12", centered && "text-center")}>
      <div>
        <h2
          id={id}
          className={cn(
            "break-words",
            size === "home"
              ? "text-[32px] leading-[1.1] lg:text-[52px] [&:lang(ar)]:leading-[1.3]"
              : "type-h2 [&:lang(ar)]:leading-[1.3]",
          )}
        >
          {title}
        </h2>
        {body ? (
          <p
            className={cn(
              "type-lead mt-[14px] text-muted-foreground in-data-[ground=dark]:text-paper/80",
              size === "home" ? "max-w-[460px]" : "max-w-[520px]",
              centered && "mx-auto text-balance",
              bodyClassName,
            )}
          >
            {body}
          </p>
        ) : null}
      </div>
      {action ? <div className="hidden shrink-0 lg:block">{action}</div> : null}
    </div>
  );
}
