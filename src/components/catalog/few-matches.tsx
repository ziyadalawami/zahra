import { getTranslations } from "next-intl/server";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

type FewMatchesProps = {
  count: number;
  /** The same list without its filters. */
  clearHref: string;
};

/** Under a list that filters have cut to one to three products (026 research R20, board `ShopCategory`). */
export async function FewMatches({ count, clearHref }: FewMatchesProps) {
  const t = await getTranslations("shop.fewMatches");
  return (
    <div data-slot="few-matches" className="panel mt-12 flex flex-col items-start gap-[14px] p-6">
      <p className="font-display text-[22px] leading-[1.3] font-normal [&:lang(en)]:tracking-[-0.025em]">
        {t("title", { count })}
      </p>
      <p className="text-[15px] text-muted-foreground">{t("body")}</p>
      <Button asChild variant="outline" size="sm" className="relative">
        <Link href={clearHref} scroll={false}>
          {t("clear")}
          <PendingLinkIndicator />
        </Link>
      </Button>
    </div>
  );
}
