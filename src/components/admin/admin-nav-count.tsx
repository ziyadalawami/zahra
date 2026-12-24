import { useFormatter, useTranslations } from "next-intl";
import type { AdminCounts } from "@/lib/admin/admin-counts";
import { formatCount } from "@/lib/locale-format";

/** The gold number beside "Orders" and "Reviews" (specs/029-admin-pages FR-014); 0 shows nothing. */
export function AdminNavCount({ kind, count }: { kind: keyof AdminCounts; count: number }) {
  const t = useTranslations("admin");
  const format = useFormatter();
  if (count === 0) return null;
  return (
    <span data-slot="admin-nav-count" data-count={count} className="ms-auto">
      <span
        aria-hidden="true"
        className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-gold px-[6px] text-[12px] leading-none font-medium text-pomegranate tabular-nums"
      >
        {formatCount(format, count)}
      </span>
      <span className="sr-only">
        {kind === "pendingOrders" ? t("frame.pendingOrders", { count }) : t("reviewsAwaiting", { count })}
      </span>
    </span>
  );
}
