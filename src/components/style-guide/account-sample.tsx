import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { AccountNav } from "@/components/account/account-nav";
import { AuthDivider } from "@/components/auth/auth-divider";
import { AuthFrame, CardFoot } from "@/components/auth/auth-frame";
import { GoogleButtonView } from "@/components/auth/google-login-button";
import { ErrorArch, ErrorScene } from "@/components/error-scene";
import { ButtonLink } from "@/components/layout/button-link";
import { TextLink } from "@/components/layout/text-link";
import { OrderList } from "@/components/orders/order-list";
import { PaymentStatusBadge } from "@/components/orders/payment-status-badge";
import { ReviewStatusBadge } from "@/components/reviews/review-status-badge";
import { WishlistItem } from "@/components/wishlist/wishlist-item";
import type { ProductCardView } from "@/lib/catalog/localize";

/**
 * The account, login and error pieces (specs/028-account-auth-errors FR-036): the links between the
 * account pages, the status labels, an order's row, a wishlist card, the login card and the 404 page.
 */
export async function AccountSample({ product, currency }: { product: ProductCardView; currency: string }) {
  const tAuth = await getTranslations("auth");
  const tNotFound = await getTranslations("notFound");
  const em = (chunks: ReactNode) => <em>{chunks}</em>;

  return (
    <div className="flex flex-col gap-6">
      <div data-ground="dark" className="rounded-md bg-pomegranate px-4 py-6 text-paper lg:px-6">
        <AccountNav current="orders" />
      </div>
      <div className="flex flex-wrap gap-3">
        <PaymentStatusBadge method="CARD" status="UNPAID" />
        <PaymentStatusBadge method="CARD" status="PAID" />
        <PaymentStatusBadge method="CARD" status="FAILED" />
        <ReviewStatusBadge status="PENDING" />
        <ReviewStatusBadge status="PUBLISHED" />
        <ReviewStatusBadge status="REJECTED" />
      </div>
      <div className="max-w-[960px]">
        <OrderList
          orders={[
            {
              orderNumber: "7KQ2MX9P",
              displayNumber: "7KQ2-MX9P",
              status: "OUT_FOR_DELIVERY",
              currency,
              totalMinor: product.priceMinor,
              placedAt: new Date("2026-12-16T09:00:00Z"),
              deliveryDate: "2026-12-17",
              photos: [product.mainImage?.path ?? null, null],
              payment: { method: "CASH_ON_DELIVERY", status: "UNPAID", deadline: null },
            },
          ]}
        />
      </div>
      <ul className="grid max-w-xl grid-cols-2 gap-x-3 lg:gap-x-6">
        <WishlistItem product={product} />
      </ul>
      <div data-sample="login-card" className="overflow-hidden rounded-md pb-10">
        <AuthFrame heading={tAuth.rich("login.heading", { em })} lead={tAuth("login.lead")} entrance={false}>
          <GoogleButtonView type="button" label={tAuth("google.login")} pendingLabel={tAuth("google.pending")} />
          <AuthDivider />
          <CardFoot>
            {tAuth("login.newHere")}{" "}
            <TextLink kind="inline" href="/signup" className="font-medium">
              {tAuth("login.createAccount")}
            </TextLink>
          </CardFoot>
        </AuthFrame>
      </div>
      <div data-sample="error-page" className="overflow-hidden rounded-md">
        <ErrorScene
          mark={<ErrorArch />}
          label={tNotFound("eyebrow")}
          title={tNotFound.rich("heading", { em })}
          body={tNotFound("description")}
        >
          <ButtonLink href="/shop" variant="paper">
            {tNotFound("goToShop")}
          </ButtonLink>
          <ButtonLink href="/" variant="outline" arrow={false}>
            {tNotFound("backHome")}
          </ButtonLink>
        </ErrorScene>
      </div>
    </div>
  );
}
