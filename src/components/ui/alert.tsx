import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, type LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * shadcn/ui Alert in the boards' `.note` look (specs/027-cart-and-checkout T009): a soft ground per
 * kind (kraft for information, sage for success, blush for a warning or an error), ink text and an
 * icon that names the kind, so it never rests on colour alone. The icon is drawn here; callers pass
 * only the words. It sets no `role`: callers choose `alert` or `status` so screen readers announce
 * it the right way (the auth forms rely on this). It sits in a `reveal` wrapper: when a notice
 * appears, its space opens so the content below glides down, and the notice fades in inside it
 * (globals.css, "Notices"; design-motion 2026-11-29). Props, the ref and `className` go to the
 * notice itself.
 */
const alertVariants = cva(
  "relative flex w-full items-start gap-3 rounded-md px-4 py-[14px] text-start text-[15px] leading-normal text-foreground *:[svg]:mt-px *:[svg]:size-5 *:[svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-kraft-light *:[svg]:text-warning",
        destructive: "bg-secondary *:[svg]:text-destructive",
        success: "bg-accent *:[svg]:text-success",
        warning: "bg-secondary *:[svg]:text-warning",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const ICONS = {
  default: InfoIcon,
  destructive: CircleAlertIcon,
  success: CircleCheckIcon,
  warning: CircleAlertIcon,
} as const;

type AlertProps = ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    /** Instead of the kind's own icon (the login page's lock); `null` for a plain tip. */
    icon?: LucideIcon | null;
  };

function Alert({ className, variant, icon, children, ...props }: AlertProps) {
  const Icon = icon === undefined ? ICONS[variant ?? "default"] : icon;
  return (
    <div data-slot="alert-reveal" className="reveal">
      <div data-slot="alert" className={cn(alertVariants({ variant }), className)} {...props}>
        {Icon ? <Icon strokeWidth={1.25} aria-hidden="true" /> : null}
        <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>
      </div>
    </div>
  );
}

function AlertTitle({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="alert-title" className={cn("font-medium break-words", className)} {...props} />;
}

function AlertDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="alert-description" className={cn("break-words [&_a:not(.link-z3)]:underline", className)} {...props} />
  );
}

export { Alert, AlertTitle, AlertDescription };
