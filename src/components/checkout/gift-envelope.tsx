import type { ReactNode } from "react";
import { ArchMark } from "@/components/brand/arch-mark";
import { cn } from "@/lib/utils";

type GiftEnvelopeProps = {
  /** The text area, or the written message. */
  children: ReactNode;
  /** The card is a field: its border keeps 3:1 against the kraft and it shows focus. */
  writable?: boolean;
  className?: string;
};

/**
 * The gift card in its open kraft envelope (specs/027-cart-and-checkout research R11, the boards'
 * `.env`): the flap's edge, then a white card with the arch mark. It stands still; the home page's
 * envelope (`NoteBand`) is a separate piece drawn for its scroll motion.
 */
export function GiftEnvelope({ children, writable = false, className }: GiftEnvelopeProps) {
  return (
    <div
      data-slot="gift-envelope-card"
      className={cn(
        "relative overflow-hidden rounded-md bg-kraft px-[18px] pb-[18px]",
        writable ? "pt-14" : "pt-12",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[70px] bg-kraft-back [clip-path:polygon(0_0,100%_0,50%_100%)]"
      />
      <div
        className={cn(
          "relative rounded-[4px] bg-card p-[18px] shadow-[0_8px_18px_-10px_rgb(51_40_42/0.45)]",
          writable && "border border-muted-foreground has-focus-visible:border-primary has-focus-visible:shadow-[0_0_0_2px_var(--primary)]",
        )}
      >
        <ArchMark height={24} className="text-primary" />
        {children}
      </div>
    </div>
  );
}
