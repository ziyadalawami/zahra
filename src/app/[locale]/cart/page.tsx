import { ArrowLeftIcon, GiftIcon } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ViewTransition } from "react";
import { CartEmpty } from "@/components/cart/cart-empty";
import { CartLine } from "@/components/cart/cart-line";
import { CartNotices } from "@/components/cart/cart-notices";
import { TWO_COLUMNS } from "@/components/checkout/two-columns";
import { CartSummary } from "@/components/cart/cart-summary";
import { PageOpening } from "@/components/layout/page-opening";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { TextLink } from "@/components/layout/text-link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { resolveLocale } from "@/i18n/resolve-locale";
import { readCartRows, resolveCartOwner } from "@/lib/cart/cart-store";
import { sweepOverduePayments } from "@/lib/payments/payment-expiry";
import { localizeCart } from "@/lib/cart/localize-cart";
import { readDeliveryConfig } from "@/lib/checkout/delivery-store";
import { orderTotals } from "@/lib/checkout/order-pricing";
import { buildPageMetadata } from "@/lib/page-metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Each shopper's own cart: read on every request, never cached or indexed
// (specs/006-shopping-cart contracts/routes.md "/cart").
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "cart" });
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    href: "/cart",
    noIndexFollow: true,
  });
}

export default async function CartPage({ params, searchParams }: PageProps) {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "cart" });
  // Set by checkout when a placement found too little stock (specs/011-product-inventory FR-019).
  const stockChanged = (await searchParams).notice === "stockChanged";
  // Reading never writes (research R9): a stale guest cart reads as empty.
  // Units held by lapsed card orders go back on sale before the cart is checked (015 R9).
  await sweepOverduePayments("render");
  const cart = localizeCart(await readCartRows(await resolveCartOwner()), locale);

  const lines = cart.lines.length > 0;
  const notices = (
    <>
      {stockChanged ? (
        <Alert variant="warning" data-slot="cart-stock-changed" className="mb-8">
          <AlertDescription>{t("notices.stockChanged")}</AlertDescription>
        </Alert>
      ) : null}
      {cart.notices.length > 0 ? (
        // Folds away when dismissed (globals.css, "Folds"); the margin is inside, so it goes too.
        <div data-slot="cart-notices-fold" className="fold" data-rest="">
          <div className="pb-8">
            <CartNotices notices={cart.notices} />
          </div>
        </div>
      ) : null}
    </>
  );

  return (
    <>
      <PageOpening id="cart-title" title={t.rich("heading", { em: (chunks) => <em>{chunks}</em> })}>
        {lines ? (
          <p data-slot="cart-opening-count" className="mt-3 text-[13px] text-paper/80">
            {t("summary.items", { count: cart.totalQuantity })}
          </p>
        ) : null}
      </PageOpening>
      {lines ? (
        <div className={TWO_COLUMNS}>
          <div className="min-w-0">
            {notices}
            <ul aria-label={t("line.listLabel")} data-slot="cart-lines" className="border-t border-border">
              {/* A removed line fades and the rest glide up (globals.css, "Removing a line"). */}
              {cart.lines.map((line, index) => (
                <ViewTransition
                  key={line.slug}
                  name={`cart-line-${line.slug}`}
                  update="list-move"
                  exit="list-gone"
                  default="none"
                >
                  <CartLine line={line} eager={index < 3} />
                </ViewTransition>
              ))}
            </ul>
            <div
              data-slot="cart-gift-band"
              data-ground="dark"
              className="mt-8 flex items-center gap-4 rounded-md bg-pomegranate p-5"
            >
              <GiftIcon strokeWidth={1.25} className="size-7 shrink-0 text-gold" aria-hidden="true" />
              <p className="flex-1 text-[15px] text-paper">{t("giftBand")}</p>
            </div>
            <TextLink kind="single" href="/shop" data-slot="cart-continue" className="mt-6 gap-2">
              <ArrowLeftIcon strokeWidth={1.5} className="size-[18px] rtl:-scale-x-100" aria-hidden="true" />
              {t("continueShopping")}
              <PendingLinkIndicator />
            </TextLink>
          </div>
          <CartSummary
            totals={orderTotals({ lines: cart.lines, deliveryFeeMinor: (await readDeliveryConfig()).feeMinor })}
            needsAttention={cart.needsAttention}
          />
        </div>
      ) : (
        <>
          {stockChanged || cart.notices.length > 0 ? <div className="page-wrap pt-8">{notices}</div> : null}
          <CartEmpty />
        </>
      )}
    </>
  );
}
