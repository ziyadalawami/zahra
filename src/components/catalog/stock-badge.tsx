import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

/**
 * The "Out of stock" label (specs/011-product-inventory FR-007, contracts/ui-stock.md). Muted, not
 * destructive: a sold-out product isn't an error. Product cards show the sold-out kraft tag
 * instead (024 "Kraft tag").
 */
export function StockBadge({ className, decorative = false }: { className?: string; decorative?: boolean }) {
  const t = useTranslations("catalog");
  return (
    <Badge variant="muted" data-slot="stock-badge" aria-hidden={decorative || undefined} className={className}>
      {t("outOfStock")}
    </Badge>
  );
}

