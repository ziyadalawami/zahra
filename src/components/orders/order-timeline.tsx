import { CheckIcon, XIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { formatDateTime } from "@/lib/locale-format";
import type { OrderTimeline as OrderTimelineView, TimelineStepState, TimelineStepStatus } from "@/lib/checkout/order-status";
import { env } from "@/lib/env";
import { cn } from "@/lib/utils";

const STEP_KEY = {
  PENDING: "placed",
  PREPARING: "preparing",
  OUT_FOR_DELIVERY: "outForDelivery",
  DELIVERED: "delivered",
} as const satisfies Record<TimelineStepStatus, string>;

const STATE_KEY = {
  done: "stateDone",
  current: "stateCurrent",
  upcoming: "stateUpcoming",
} as const satisfies Record<TimelineStepState, string>;

const STEP = "relative flex min-w-0 items-start gap-4 lg:flex-1 lg:flex-col lg:gap-[14px] lg:pe-4";
const WORDS = "flex min-w-0 flex-col text-[13px] text-muted-foreground";
const NAME = "font-display text-[19px] leading-[1.4] font-light";

function StepMarker({ state, placed }: { state: TimelineStepState; placed: boolean }) {
  const traced = placed && state === "current";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative z-1 grid size-7 shrink-0 place-items-center rounded-full bg-paper",
        state === "done" && "border border-primary bg-primary text-primary-foreground",
        state === "current" && "border-2 border-primary",
        state === "current" && !traced && "shadow-[0_0_0_5px_rgb(162_74_91/0.15)]",
        state === "upcoming" && "border border-pomegranate/30",
      )}
    >
      {/* Right after placing, the same ring draws itself around the step (globals.css, "Order placed"). */}
      {traced ? (
        <svg
          data-slot="order-step-trace"
          viewBox="0 0 38 38"
          className="absolute -inset-[7px] size-[38px] fill-none stroke-primary/15"
        >
          <circle cx="19" cy="19" r="16.5" strokeWidth="5" pathLength={1} transform="rotate(-90 19 19)" />
        </svg>
      ) : null}
      {state === "done" ? <CheckIcon strokeWidth={1.25} className="size-4" /> : null}
      {state === "current" ? <span className="size-[10px] rounded-full bg-primary" /> : null}
    </span>
  );
}

/**
 * Where the order is: Placed, Preparing, Out for delivery and Delivered, then a Cancelled row
 * when it was cancelled (specs/013-order-tracking-cancel FR-006–FR-010, research R10,
 * contracts/ui-order-tracking.md "OrderTimeline"). The boards' `.tl` (specs/027-cart-and-checkout
 * research R14): dots on a dotted rose thread, down the page on phones and a row from `lg`, running
 * in the reading direction. The state is in text as well as color, and the current step carries
 * `aria-current="step"`. Works without JavaScript.
 */
export async function OrderTimeline({
  timeline,
  placed = false,
  expected = null,
}: {
  timeline: OrderTimelineView;
  /** True right after checkout: the current step's ring draws itself in. */
  placed?: boolean;
  /** The chosen date and time in words, on "Out for delivery" until it is reached (FR-030). */
  expected?: { date: string; slot: string | null } | null;
}) {
  const t = await getTranslations("orders.timeline");
  const format = await getFormatter();
  const time = (at: Date) => (
    <time dateTime={at.toISOString()} className="tabular-nums">
      {formatDateTime(format, at, env.STORE_TIME_ZONE)}
    </time>
  );

  return (
    <ol
      data-slot="order-timeline"
      className="relative flex flex-col gap-[22px] before:absolute before:inset-x-[14px] before:top-[13px] before:hidden before:border-t-2 before:border-dotted before:border-primary/70 lg:flex-row lg:gap-0 lg:before:block"
    >
      {timeline.steps.map((step, index) => {
        const isLast = index === timeline.steps.length - 1 && !timeline.cancelled;
        return (
          <li
            key={step.status}
            data-state={step.state}
            data-step={step.status}
            aria-current={step.state === "current" ? "step" : undefined}
            className={STEP}
          >
            {/* The thread to the next dot on phones; from `lg` the list draws one line. */}
            {isLast ? null : (
              <span
                aria-hidden="true"
                className="absolute start-[13px] top-[14px] -bottom-9 border-s-2 border-dotted border-primary/70 lg:hidden"
              />
            )}
            <StepMarker state={step.state} placed={placed} />
            <div className={WORDS}>
              <span
                className={cn(NAME, step.state === "upcoming" ? "text-muted-foreground" : "text-foreground")}
              >
                {t(STEP_KEY[step.status])}
              </span>
              <span className="sr-only">{t(STATE_KEY[step.state])}</span>
              {step.at ? time(step.at) : null}
              {expected && step.status === "OUT_FOR_DELIVERY" && step.state === "upcoming" ? (
                <span data-slot="order-expected" className="flex flex-col">
                  <span>{expected.date}</span>
                  {expected.slot ? <span>{expected.slot}</span> : null}
                </span>
              ) : null}
            </div>
          </li>
        );
      })}
      {timeline.cancelled ? (
        <li data-state="cancelled" className={STEP}>
          <span
            aria-hidden="true"
            className="relative z-1 grid size-7 shrink-0 place-items-center rounded-full border border-pomegranate/30 bg-paper text-muted-foreground"
          >
            <XIcon strokeWidth={1.25} className="size-4" />
          </span>
          <div className={WORDS}>
            <span className={cn(NAME, "text-foreground")}>{t("cancelled")}</span>
            {timeline.cancelled.at ? time(timeline.cancelled.at) : null}
            {timeline.cancelled.by ? (
              <span data-slot="order-cancelled-by">
                {timeline.cancelled.by === "customer"
                  ? t("cancelledByYou")
                  : timeline.cancelled.by === "unpaid"
                    ? t("cancelledUnpaid")
                    : t("cancelledByStore")}
              </span>
            ) : null}
          </div>
        </li>
      ) : null}
    </ol>
  );
}
