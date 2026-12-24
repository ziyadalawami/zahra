import { HeartIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/empty-state";

/** The empty wishlist (specs/016-wishlist FR-017): how to save products and a way to the shop. */
export async function WishlistEmpty() {
  const t = await getTranslations("wishlist.empty");
  return (
    <EmptyState
      slot="wishlist-empty"
      icon={HeartIcon}
      title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
      body={t("body")}
      actionLabel={t("shop")}
      actionHref="/shop"
    />
  );
}
