import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { WishlistEmpty } from "@/components/wishlist/wishlist-empty";
import { PRODUCT_GRID } from "@/components/catalog/product-grid-classes";
import { WishlistItem } from "@/components/wishlist/wishlist-item";
import { WishlistPageNotice } from "@/components/wishlist/wishlist-page-notice";
import { resolveLocale } from "@/i18n/resolve-locale";
import { localizeProductName } from "@/lib/cart/localize-cart";
import { localizeProductCard } from "@/lib/catalog/localize";
import { getProductBySlug } from "@/lib/catalog/queries";
import { requireCustomer } from "@/lib/checkout/access";
import { buildPageMetadata } from "@/lib/page-metadata";
import { sweepOverduePayments } from "@/lib/payments/payment-expiry";
import { wishlistPageNoticeSchema } from "@/lib/wishlist/page-notice";
import { pendingWishlistProductSchema } from "@/lib/wishlist/schemas";
import { readWishlist } from "@/lib/wishlist/wishlist-store";
import { AccountShell } from "@/components/account/account-shell";

/** The cards a first screen can show; their photos load with the page. */
const FIRST_SCREEN_CARDS = 4;

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// One customer's saved products: read on every request, never cached or indexed
// (specs/016-wishlist contracts/routes.md, FR-018). No loading.tsx: links show
// PendingLinkIndicator (007 research R11).
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "wishlist.meta" });
  return buildPageMetadata({ title: t("title"), description: t("description"), href: "/wishlist", noIndex: true });
}

/** "My wishlist" (specs/016-wishlist US3, FR-009–FR-017, research R6). */
export default async function WishlistPage({ params, searchParams }: PageProps) {
  const locale = await resolveLocale(params);
  const session = await requireCustomer(locale, "/wishlist", "wishlist");
  // The page shows stock: release lapsed card-order holds first (specs/015-card-payments research R9).
  await sweepOverduePayments("render");
  const t = await getTranslations({ locale, namespace: "wishlist" });
  const products = (await readWishlist(session.user.id)).map((row) => localizeProductCard(row.product, locale));

  // A plain form post's result (FR-016): `?notice=` and the product it was about.
  const query = await searchParams;
  const notice = wishlistPageNoticeSchema.parse(query.notice);
  const noticeSlug = notice ? pendingWishlistProductSchema.parse(query.product) : undefined;
  const noticeProduct = noticeSlug ? await getProductBySlug(noticeSlug) : null;

  const noticeLine = notice ? (
    <WishlistPageNotice
      notice={notice}
      productName={noticeProduct ? localizeProductName(noticeProduct, locale) : null}
    />
  ) : null;

  return (
    <AccountShell
      current="wishlist"
      id="wishlist-title"
      title={t.rich("heading", { em: (chunks) => <em>{chunks}</em> })}
      // An empty list says it is empty once, in its own message, so this line says what it holds.
      body={products.length > 0 ? t("count", { count: products.length }) : t("meta.description")}
      bodySlot="wishlist-count"
      frame={products.length === 0 ? null : undefined}
    >
      {products.length === 0 ? (
        <>
          {noticeLine ? <div className="page-wrap pt-10">{noticeLine}</div> : null}
          <WishlistEmpty />
        </>
      ) : (
        <div className="flex flex-col gap-8">
          {noticeLine}
          {/* The shop's grid without its entrance (`ProductGridList`). */}
          <ul
            aria-label={t("listLabel")}
            data-slot="wishlist-list"
            className={PRODUCT_GRID}
          >
            {products.map((product, index) => (
              <WishlistItem key={product.slug} product={product} eager={index < FIRST_SCREEN_CARDS} />
            ))}
          </ul>
        </div>
      )}
    </AccountShell>
  );
}
