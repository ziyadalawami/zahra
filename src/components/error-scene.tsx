import type { ReactNode } from "react";
import { ArchMark } from "@/components/brand/arch-mark";
import { cn } from "@/lib/utils";

type ErrorSceneProps = {
  /** `ErrorArch` or an icon in an `ErrorRing`. */
  mark: ReactNode;
  /** The small line over the heading ("Error 404"). */
  label?: string;
  /** The page's one heading; an `<em>` in it is the accent word. */
  title: ReactNode;
  body: string;
  /** The buttons, the main one first. */
  children: ReactNode;
  /** `alert` for errors, so the message is announced. */
  role?: "alert";
  /** Fill the whole window: the pages without a header and footer. */
  fullWindow?: boolean;
  /** No soft entrance: the admin pages, which have none (specs/029-admin-pages FR-003). */
  still?: boolean;
};

/**
 * The 404 and error pages (specs/028-account-auth-errors research R14, boards `.er`): a mark, a
 * heading, a line and the ways on, centred on pomegranate. It reads no translations and draws no
 * links of its own, so the pages outside the locale layout use it too.
 */
export function ErrorScene({ mark, label, title, body, children, role, fullWindow = false, still = false }: ErrorSceneProps) {
  return (
    <section
      role={role}
      data-slot="error-scene"
      data-ground="dark"
      className={cn(
        "flex flex-col items-center justify-center bg-pomegranate px-4 pt-[72px] pb-24 text-center text-paper lg:px-16 lg:py-24",
        fullWindow ? "min-h-dvh" : "min-h-[720px] lg:min-h-[780px]",
      )}
    >
      <div className={cn("flex w-full flex-col items-center", !still && "hero-enter")}>
        {mark}
        {label ? <p className="label-text mt-7 text-paper/78">{label}</p> : null}
        <h1 className={cn("type-h1 max-w-[14ch] break-words text-paper [&:lang(ar)]:leading-[1.3]", label ? "mt-2" : "mt-7")}>
          {title}
        </h1>
        <p className={cn("type-lead mt-[14px] break-words text-paper/80", label ? "max-w-[420px]" : "max-w-[480px]")}>{body}</p>
        <div className="mt-8 flex w-full max-w-[358px] flex-col gap-[10px] lg:w-auto lg:max-w-none lg:flex-row lg:justify-center">
          {children}
        </div>
      </div>
    </section>
  );
}

/** The arch mark with its sprig still in bud: nothing here has opened. */
export function ErrorArch() {
  return <ArchMark open={0} height={104} className="text-gold" />;
}

/** A thin ring round the icon that names the fault. */
export function ErrorRing({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden="true" className="grid size-[72px] place-items-center rounded-full border border-paper/30 text-gold *:[svg]:size-8">
      {children}
    </span>
  );
}
