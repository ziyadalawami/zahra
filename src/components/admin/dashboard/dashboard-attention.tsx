import { ChevronRightIcon, CreditCardIcon, PackageIcon, StarIcon, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ComponentProps } from "react";
import { ADMIN_LIFT_CLASSES } from "@/components/admin/admin-card";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type AttentionProps = { outOfStock: number; refundsNeeded: number; reviewsAwaiting: number };

type Item = {
  slot: string;
  href: ComponentProps<typeof Link>["href"];
  text: string;
  icon: LucideIcon;
  className: string;
};

/**
 * What waits for a staff member (specs/029-admin-pages FR-024, research R9, board `.att`): products
 * out of stock, paid orders that were cancelled and still need a refund by hand (015 FR-022) and
 * reviews to approve (017 FR-015). Each shows only from 1 up; with nothing waiting there is no strip.
 */
export async function DashboardAttention({ outOfStock, refundsNeeded, reviewsAwaiting }: AttentionProps) {
  const t = await getTranslations("admin");
  const items: Item[] = [];
  if (outOfStock > 0) {
    items.push({
      slot: "admin-stock-attention",
      href: { pathname: "/admin/products", query: { stock: "out" } },
      text: t("home.stock.outOfStock", { count: outOfStock }),
      icon: PackageIcon,
      className: "bg-secondary text-secondary-foreground",
    });
  }
  if (refundsNeeded > 0) {
    items.push({
      slot: "admin-refunds-needed",
      href: { pathname: "/admin/orders", query: { status: "CANCELLED", payment: "paid" } },
      text: t("refundsNeeded", { count: refundsNeeded }),
      icon: CreditCardIcon,
      className: "bg-kraft-light text-warning",
    });
  }
  if (reviewsAwaiting > 0) {
    items.push({
      slot: "admin-reviews-awaiting",
      href: "/admin/reviews",
      text: t("reviewsAwaiting", { count: reviewsAwaiting }),
      icon: StarIcon,
      className: "bg-accent text-success",
    });
  }
  if (items.length === 0) return null;

  return (
    <section aria-label={t("home.attention")} data-slot="admin-attention" className="mb-5">
      <ul className="flex flex-col gap-2 lg:flex-row">
        {items.map(({ slot, href, text, icon: Icon, className }) => (
          <li key={slot} className="lg:flex-1">
            <Link
              href={href}
              data-slot={slot}
              className={cn(
                "relative flex min-h-[52px] items-center gap-3 rounded-md px-4 py-2 text-[15px] font-medium no-underline",
                ADMIN_LIFT_CLASSES,
                className,
              )}
            >
              <Icon aria-hidden="true" strokeWidth={1.25} className="size-[18px] shrink-0" />
              <span className="min-w-0">{text}</span>
              <ChevronRightIcon aria-hidden="true" strokeWidth={1.25} className="ms-auto size-4 shrink-0 rtl:-scale-x-100" />
              <PendingLinkIndicator />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
