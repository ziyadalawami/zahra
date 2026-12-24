import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Facts in two columns, name and value (specs/029-admin-pages, boards `.dl`): plain `dt` and `dd` inside. */
export function AdminDetails({ className, ...props }: ComponentProps<"dl">) {
  return (
    <dl
      {...props}
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-[10px] text-[15px] text-ink [&_dd]:min-w-0 [&_dd]:break-words [&_dt]:text-muted-foreground",
        className,
      )}
    />
  );
}
