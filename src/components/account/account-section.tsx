import type { ReactNode } from "react";

type AccountSectionProps = {
  id: string;
  heading: string;
  description?: string;
  /** Beside the heading: "Add address". */
  action?: ReactNode;
  children: ReactNode;
};

/**
 * One panel of the account page (specs/009-user-profile FR-001, boards `.acc-sec`): an anchored,
 * labelled region that the section list and the address actions link to.
 */
export function AccountSection({ id, heading, description, action, children }: AccountSectionProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="panel p-6 lg:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id={headingId} className="text-[28px] break-words">
            {heading}
          </h2>
          {description ? <p className="mt-[6px] max-w-[60ch] text-[15px] text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
