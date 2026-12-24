import { CheckIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";

type CheckoutStepsProps = { current: "details" | "review" };

const STEPS = ["details", "review"] as const;

/**
 * "1 Details, 2 Review" inside the dark opening (specs/007-checkout contracts/ui-checkout.md
 * "CheckoutSteps"; specs/027-cart-and-checkout FR-016, the boards' `.steps`). A finished step has a
 * tick and the hidden word "Completed"; the current one is `aria-current="step"`.
 */
export async function CheckoutSteps({ current }: CheckoutStepsProps) {
  const t = await getTranslations("checkout.steps");
  const currentIndex = STEPS.indexOf(current);
  return (
    <nav aria-label={t("label")} data-slot="checkout-steps" className="mt-5">
      <ol className="flex flex-wrap items-center gap-[10px] text-sm">
        {STEPS.map((step, index) => {
          const isCurrent = index === currentIndex;
          const isDone = index < currentIndex;
          return (
            <li key={step} className="flex items-center gap-[10px]">
              {index > 0 ? <span aria-hidden="true" className="h-px w-8 bg-paper/30" /> : null}
              <span
                aria-current={isCurrent ? "step" : undefined}
                data-state={isCurrent ? "current" : isDone ? "done" : "upcoming"}
                className={cn("inline-flex items-center gap-2", isCurrent ? "text-paper" : "text-paper/70")}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-6 place-items-center rounded-full border text-xs tabular-nums",
                    isCurrent
                      ? "border-gold bg-gold font-medium text-pomegranate"
                      : isDone
                        ? "border-gold text-gold"
                        : "border-paper/40",
                  )}
                >
                  {isDone ? <CheckIcon strokeWidth={1.25} className="size-[14px]" /> : index + 1}
                </span>
                {t(step)}
                {isDone ? <span className="sr-only">{t("done")}</span> : null}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
