import type { ReactNode } from "react";

type FormSectionProps = {
  /** 1 to 4, shown as "01". Decoration: the heading names the section. */
  number: number;
  headingId: string;
  heading: string;
  children: ReactNode;
};

/**
 * A numbered part of the first checkout step (specs/027-cart-and-checkout, the boards' `.fs`). From
 * `lg` the number is a ring on the form's dotted thread; on phones it stands over the heading.
 */
export function FormSection({ number, headingId, heading, children }: FormSectionProps) {
  return (
    <section
      aria-labelledby={headingId}
      data-slot="form-section"
      className="group/section relative pb-10 not-first-of-type:border-t not-first-of-type:border-border not-first-of-type:pt-9 lg:ps-[72px] lg:pb-12 lg:not-first-of-type:pt-11"
    >
      <span
        aria-hidden="true"
        className="font-display text-[15px] font-light text-primary tabular-nums lg:absolute lg:start-0 lg:top-1 lg:z-1 lg:grid lg:size-11 lg:place-items-center lg:rounded-full lg:border lg:border-primary lg:bg-paper lg:group-not-first-of-type/section:top-11"
      >
        {String(number).padStart(2, "0")}
      </span>
      <h2 id={headingId} className="mt-1 mb-5 text-[26px] leading-[1.15] text-foreground lg:mt-0.5 lg:text-[32px]">
        {heading}
      </h2>
      {children}
    </section>
  );
}
