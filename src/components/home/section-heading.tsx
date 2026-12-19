import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  id: string;
  /** May hold an `<em>` accent word, set heavier and in the brand colour. */
  title: ReactNode;
  body?: string;
  align?: "center" | "start";
  /** Shown at the inline end on wide screens (a "see all" link or the gallery arrows). */
  action?: ReactNode;
  className?: string;
};

/**
 * The heading block of a home page section (brand round 2026-11-27; twin words removed in
 * specs/024-brand-foundation FR-029): the light title and an optional line of body text.
 */
export function SectionHeading({ id, title, body, align = "start", action, className }: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        centered ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className={cn("flex max-w-2xl flex-col", centered && "items-center")}>
        <h2
          id={id}
          className={`text-[2.75rem] leading-[1.02] text-foreground sm:text-6xl [&:lang(ar)]:text-4xl [&:lang(ar)]:leading-[1.4] sm:[&:lang(ar)]:text-5xl [&_em]:text-primary`}
        >
          {title}
        </h2>
        {body ? <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">{body}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
