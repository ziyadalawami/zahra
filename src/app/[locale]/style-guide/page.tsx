import { SearchIcon, ShoppingBasketIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import { OfflineNotice } from "@/components/connection/offline-notice";
import { OfflineSubmitToast } from "@/components/connection/offline-submit-toast";
import { Spinner } from "@/components/auth/spinner";
import { FlowerInfo } from "@/components/catalog/flower-info";
import { ListingPagination } from "@/components/catalog/listing-pagination";
import { ListingSort } from "@/components/catalog/listing-sort";
import { ProductGallery } from "@/components/catalog/product-gallery";
import { ColorSwatch as ProductColorSwatch } from "@/components/catalog/color-swatch";
import { CategoryNav } from "@/components/catalog/category-nav";
import { KraftTag } from "@/components/catalog/kraft-tag";
import { Price } from "@/components/catalog/price";
import { ProductCard } from "@/components/catalog/product-card";
import { SameDayTile } from "@/components/catalog/same-day-tile";
import { ArchMark } from "@/components/brand/arch-mark";
import { SiteLogo } from "@/components/brand/site-logo";
import { LinkStem } from "@/components/brand/link-stem";
import { OCCASION_PHOTO_ALT_KEYS, OCCASION_PHOTOS } from "@/components/occasions/occasion-photos";
import { ColorSwatch } from "@/components/style-guide/color-swatch";
import {
  StyleGuideSection,
  StyleGuideSubheading,
} from "@/components/style-guide/style-guide-section";
import { CheckoutCartList } from "@/components/checkout/checkout-cart-list";
import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { DeliveryCharges } from "@/components/checkout/delivery-charges";
import { OrderLimitNotice } from "@/components/checkout/order-limit-notice";
import { SummaryTag } from "@/components/checkout/summary-tag";
import { OrderTimeline } from "@/components/orders/order-timeline";
import { OrderSummary } from "@/components/checkout/order-summary";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { AdminSample } from "@/components/style-guide/admin-sample";
import { CartSample } from "@/components/style-guide/cart-sample";
import { CheckoutSample } from "@/components/style-guide/checkout-sample";
import { DashboardSample } from "@/components/style-guide/dashboard-sample";
import { DialogSample } from "@/components/style-guide/dialog-sample";
import { AccountSample } from "@/components/style-guide/account-sample";
import { GoogleLoginSample } from "@/components/style-guide/google-login-sample";
import { ShelfSample } from "@/components/style-guide/shelf-sample";
import { SheetSample } from "@/components/style-guide/sheet-sample";
import { ChipCheckbox, ChipLink } from "@/components/ui/chip";
import { ToastProvider, ToastViewport } from "@/components/ui/toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CountBadge, IconButton } from "@/components/ui/icon-button";
import { PageOpening } from "@/components/layout/page-opening";
import { ButtonLink } from "@/components/layout/button-link";
import { TextLink } from "@/components/layout/text-link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@/i18n/navigation";
import { resolveLocale } from "@/i18n/resolve-locale";
import { COLOR_KEYS } from "@/lib/catalog/colors";
import { OCCASION_SLUGS } from "@/lib/catalog/occasions";
import { localizeFlowerInfo, localizeName, localizeProductCard } from "@/lib/catalog/localize";
import { paginate } from "@/lib/catalog/pagination";
import { EMPTY_QUERY } from "@/lib/catalog/shop-query";
import {
  COLOR_TOKEN_GROUPS,
  COLOR_TOKENS,
  RADIUS_SCALE,
  TYPE_SCALE,
} from "@/lib/design-tokens";
import type { OrderTimeline as OrderTimelineView } from "@/lib/checkout/order-status";
import { env } from "@/lib/env";
import { HOME_HERO } from "@/lib/home-hero";
import { buildPageMetadata } from "@/lib/page-metadata";
import { formatBadgeCount } from "@/lib/cart/badge-count";
import { formatCount, formatDeliveryDate } from "@/lib/locale-format";
import { NAV_ITEMS } from "@/lib/nav-items";
import { cn } from "@/lib/utils";
import { CATEGORY_SEEDS } from "../../../../prisma/seed-data/categories";
import { PRODUCT_SEEDS } from "../../../../prisma/seed-data/products";

type PageProps = { params: Promise<{ locale: string }> };

/**
 * Sample products for the catalog pieces: static seed data, so this page reads no database. The
 * second one is shown out of stock (specs/011-product-inventory tasks T027).
 */
/** The first sample has three published reviews (4.3), the second none (specs/017-product-reviews). */
const SAMPLE_PRODUCTS = PRODUCT_SEEDS.slice(0, 2).map((product, index) => ({
  ...product,
  stock: index === 1 ? 0 : 20,
  ratingCount: index === 0 ? 3 : 0,
  ratingSum: index === 0 ? 13 : 0,
  category: CATEGORY_SEEDS.find((category) => category.slug === product.categorySlug) ?? CATEGORY_SEEDS[0],
}));
const CART_SAMPLE = PRODUCT_SEEDS.find((product) => product.slug === "blush-rose-posy") ?? PRODUCT_SEEDS[0];

const FIELD_STATES = ["default", "focused", "error", "disabled"] as const;
/** A static listing state for the sort and page links: page 5 of 10, sorted by price. */
const LISTING_QUERY = { ...EMPTY_QUERY, sort: "price-asc" as const };
const LISTING_WINDOW = paginate(240, 5);
/** An order being prepared (specs/027-cart-and-checkout FR-034). */
const SAMPLE_TIMELINE: OrderTimelineView = {
  steps: [
    { status: "PENDING", state: "done", at: new Date("2026-12-21T09:12:00Z") },
    { status: "PREPARING", state: "current", at: new Date("2026-12-22T06:30:00Z") },
    { status: "OUT_FOR_DELIVERY", state: "upcoming", at: null },
    { status: "DELIVERED", state: "upcoming", at: null },
  ],
  cancelled: null,
};
/** The focus ring drawn statically, as the global `:focus-visible` rule draws it (024 FR-015). */
const FOCUS_RING_DEMO = "outline-2 outline-offset-2 outline-ring";
/** Looks like the real `:focus-visible` ring, so the focused state can be shown statically. */
const FOCUS_DEMO_CLASSES =
  "border-primary shadow-[0_0_0_4px_rgb(162_74_91/0.15)] outline-2 outline-offset-2 outline-ring";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "styleGuide" });
  // Reference page for the team: reachable by link, kept out of search and navigation (FR-022).
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    href: "/style-guide",
    noIndex: true,
  });
}

/**
 * The design system on one page (specs/003-design-system US3, FR-021): colors, typefaces and
 * type scale in both scripts, spacing and radius, buttons, fields, alerts, cards, the
 * logo, occasion photos, the listing sort, page links and product gallery (specs/010), and the
 * cart and checkout pieces.
 */
export default async function StyleGuidePage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "styleGuide" });
  const tOccasions = await getTranslations({ locale, namespace: "occasions" });
  const tColors = await getTranslations({ locale, namespace: "catalog.colors" });
  const tHero = await getTranslations({ locale, namespace: "home.hero" });
  const tPay = await getTranslations({ locale, namespace: "checkout.payment" });
  const tCheckoutCart = await getTranslations({ locale, namespace: "checkout.cart" });
  const tDate = await getTranslations({ locale, namespace: "checkout.date" });
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const tShop = await getTranslations({ locale, namespace: "shop" });
  const format = await getFormatter({ locale });
  const badge = (count: number) => formatBadgeCount(count, (value) => formatCount(format, value));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <header className="py-14 sm:py-20">
        <h1 className="text-5xl leading-tight text-foreground sm:text-6xl">{t("title")}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{t("intro")}</p>
      </header>

      <StyleGuideSection id="colors" title={t("sections.colors")}>
        {COLOR_TOKEN_GROUPS.map((group) => (
          <div key={group}>
            <StyleGuideSubheading>{t(`colorGroups.${group}`)}</StyleGuideSubheading>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
              {COLOR_TOKENS.filter((token) => token.group === group).map((token) => (
                <ColorSwatch
                  key={token.name}
                  label={t(`colors.${token.labelKey}`)}
                  token={token.name}
                  hex={token.value}
                />
              ))}
            </div>
          </div>
        ))}
      </StyleGuideSection>

      <StyleGuideSection id="typography" title={t("sections.typography")}>
        <div>
          <StyleGuideSubheading>{t("typefaces")}</StyleGuideSubheading>
          <div className="grid gap-4 lg:grid-cols-2">
            {(["latin", "arabic"] as const).map((script) => {
              const lang = script === "latin" ? "en" : "ar";
              const display = script === "latin" ? "displayLatin" : "displayArabic";
              const body = script === "latin" ? "bodyLatin" : "bodyArabic";
              return (
                <Card key={script} className="gap-4 px-6">
                  <p className="label-text text-muted-foreground">{t(`scripts.${script}`)}</p>
                  <div lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className="flex flex-col gap-4 text-start">
                    <div>
                      <p dir="ltr" className="text-start text-xs text-muted-foreground">
                        {t("fontLabel", { role: t("fontRoles.display"), font: t(`fonts.${display}`) })}
                      </p>
                      <p className="mt-1 font-display text-4xl leading-snug font-light">{t(`samples.${script}`)}</p>
                    </div>
                    <div>
                      <p dir="ltr" className="text-start text-xs text-muted-foreground">
                        {t("fontLabel", { role: t("fontRoles.body"), font: t(`fonts.${body}`) })}
                      </p>
                      <p className="mt-1 font-sans text-lg">{t(`samples.${script}`)}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
        <div>
          <StyleGuideSubheading>{t("typeScale")}</StyleGuideSubheading>
          {/* The kit's type styles in the page's language; the measurement test reads these
              (specs/024-brand-foundation tests/e2e/helpers/board-values.ts). */}
          <ul className="flex flex-col divide-y divide-border">
            {TYPE_SCALE.map((step) => (
              <li key={step.key} className="grid gap-2 py-4 lg:grid-cols-[10rem_1fr] lg:items-baseline">
                <span className="label-text text-muted-foreground">{t(`type.${step.key}`)}</span>
                <p
                  data-sample={`type-${step.key}`}
                  className={cn("text-start break-words", step.className, step.key === "label" && "text-muted-foreground")}
                >
                  {step.key === "h1" ? t.rich("accentSample", { em: (chunks) => <em>{chunks}</em> }) : t(`samples.${locale === "ar" ? "arabic" : "latin"}`)}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <StyleGuideSubheading>{t("onDark")}</StyleGuideSubheading>
          <div data-ground="dark" className="rounded-md bg-pomegranate px-6 py-8">
            <p data-sample="type-h2-dark" className="type-h2">
              {t.rich("accentSample", { em: (chunks) => <em>{chunks}</em> })}
            </p>
          </div>
        </div>
        <div>
          <StyleGuideSubheading>{t("pageFrame")}</StyleGuideSubheading>
          <div className="overflow-hidden rounded-md border border-border">
            <div data-sample="wrap" className="page-wrap bg-secondary/60">
              <p className="bg-card py-3 text-muted-foreground">{t("pageFrameNote")}</p>
            </div>
          </div>
        </div>
      </StyleGuideSection>

      <StyleGuideSection id="spacing" title={t("sections.spacing")}>
        <div>
          <StyleGuideSubheading>{t("radiusScale")}</StyleGuideSubheading>
          <ul className="flex flex-wrap gap-4">
            {RADIUS_SCALE.map((step) => (
              <li key={step.key} className="flex flex-col items-center gap-2">
                <span className={`size-20 border border-pomegranate/[.22] bg-photo-ground ${step.className}`} />
                <span className="text-sm text-muted-foreground">{t(`radius.${step.key}`)}</span>
              </li>
            ))}
          </ul>
        </div>
      </StyleGuideSection>

      <StyleGuideSection id="buttons" title={t("sections.buttons")}>
        <div>
          <StyleGuideSubheading>{t("onLight")}</StyleGuideSubheading>
          <div className="flex flex-wrap items-center gap-3">
            <Button data-sample="button-default">{t("buttonVariants.default")}</Button>
            <Button data-sample="button-outline" variant="outline">
              {t("buttonVariants.outline")}
            </Button>
            <Button variant="ghost">{t("buttonVariants.ghost")}</Button>
            <Button variant="destructive">{t("buttonVariants.destructive")}</Button>
            <ButtonLink href="/shop">{t("arrowButton")}</ButtonLink>
          </div>
        </div>
        <div>
          <StyleGuideSubheading>{t("onDark")}</StyleGuideSubheading>
          <div data-ground="dark" className="flex flex-wrap items-center gap-3 rounded-md bg-pomegranate px-6 py-8">
            <Button data-sample="button-paper" variant="paper">
              {t("buttonVariants.paper")}
            </Button>
            <Button data-sample="button-outline-dark" variant="outline">
              {t("buttonVariants.outline")}
            </Button>
            <Button variant="ghost">{t("buttonVariants.ghost")}</Button>
          </div>
        </div>
        <div>
          <StyleGuideSubheading>{t("sizesHeading")}</StyleGuideSubheading>
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Button>{t("buttonSizes.default")}</Button>
              <Button data-sample="button-sm" size="sm">
                {t("buttonSizes.sm")}
              </Button>
            </div>
            <Button data-sample="button-full" full className="lg:max-w-md">
              {t("buttonSizes.full")}
            </Button>
          </div>
        </div>
        <div>
          <StyleGuideSubheading>{t("statesHeading")}</StyleGuideSubheading>
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled>{t("buttonStates.disabled")}</Button>
            <Button disabled aria-busy="true">
              <Spinner />
              <span>{t("buttonStates.loading")}</span>
            </Button>
            <Button className={FOCUS_RING_DEMO}>{t("buttonStates.focused")}</Button>
          </div>
        </div>
      </StyleGuideSection>

      <StyleGuideSection id="icon-buttons" title={t("sections.iconButtons")}>
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-1 text-foreground">
            <IconButton data-sample="icon-button" aria-label={t("iconButtons.search")}>
              <SearchIcon aria-hidden="true" strokeWidth={1.25} />
            </IconButton>
            <IconButton data-sample="icon-button-count" aria-label={t("iconButtons.basket", { count: 3 })}>
              <ShoppingBasketIcon aria-hidden="true" strokeWidth={1.25} />
              <CountBadge>{badge(3)}</CountBadge>
            </IconButton>
          </div>
          <div data-ground="dark" className="flex items-center gap-1 rounded-md bg-pomegranate px-3 py-2">
            <IconButton aria-label={t("iconButtons.search")}>
              <SearchIcon aria-hidden="true" strokeWidth={1.25} />
            </IconButton>
            <IconButton aria-label={t("iconButtons.basket", { count: 12 })}>
              <ShoppingBasketIcon aria-hidden="true" strokeWidth={1.25} />
              <CountBadge>{badge(12)}</CountBadge>
            </IconButton>
            <IconButton aria-label={t("iconButtons.basket", { count: 120 })}>
              <ShoppingBasketIcon aria-hidden="true" strokeWidth={1.25} />
              <CountBadge>{badge(120)}</CountBadge>
            </IconButton>
          </div>
        </div>
      </StyleGuideSection>

      <StyleGuideSection id="links" title={t("sections.links")}>
        <div>
          <StyleGuideSubheading>{t("linkSamples.header")}</StyleGuideSubheading>
          <div data-ground="dark" className="flex h-[76px] flex-wrap items-center gap-x-10 rounded-md bg-pomegranate px-6">
            {NAV_ITEMS.slice(1).map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className="link-z3"
                data-sample={index === 0 ? "link-nav-current" : index === 1 ? "link-nav" : undefined}
                aria-current={index === 0 ? "page" : undefined}
              >
                {tNav(item.labelKey)}
                <LinkStem />
              </Link>
            ))}
          </div>
        </div>
        <div>
          <StyleGuideSubheading>{t("linkSamples.footer")}</StyleGuideSubheading>
          <div className="flex flex-wrap items-center gap-x-8 rounded-md border border-pomegranate/10 bg-linear-to-b from-paper to-blush-soft px-6 py-4">
            {NAV_ITEMS.slice(1).map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className="link-z3"
                data-tone="footer"
                data-sample={index === 0 ? "link-footer-current" : index === 1 ? "link-footer" : undefined}
                aria-current={index === 0 ? "page" : undefined}
              >
                {tNav(item.labelKey)}
                <LinkStem />
              </Link>
            ))}
          </div>
        </div>
        <div>
          <StyleGuideSubheading>{t("linkSamples.single")}</StyleGuideSubheading>
          <TextLink kind="single" href="/shop" data-sample="link-single">
            {t("textLinks.action")}
          </TextLink>
        </div>
        <div>
          <StyleGuideSubheading>{t("linkSamples.inline")}</StyleGuideSubheading>
          <p className="max-w-[46ch] text-foreground">
            {t.rich("textLinks.sentence", {
              link: (chunks) => (
                <TextLink kind="inline" href="/cart" data-sample="link-inline">
                  {chunks}
                </TextLink>
              ),
            })}
          </p>
        </div>
      </StyleGuideSection>

      <StyleGuideSection id="fields" title={t("sections.fields")}>
        <div className="grid gap-6 sm:grid-cols-2">
          {FIELD_STATES.map((state) => {
            const id = `style-guide-field-${state}`;
            const isError = state === "error";
            return (
              <div key={state} className="flex flex-col gap-2">
                <p className="text-xs font-semibold text-muted-foreground">{t(`fieldStates.${state}`)}</p>
                <Label htmlFor={id} className="text-base">
                  {t("fieldLabel")}
                </Label>
                <Input
                  id={id}
                  type="email"
                  dir="ltr"
                  placeholder={t("fieldPlaceholder")}
                  disabled={state === "disabled"}
                  aria-invalid={isError ? true : undefined}
                  aria-describedby={`${id}-help`}
                  className={state === "focused" ? FOCUS_DEMO_CLASSES : undefined}
                />
                <p
                  id={`${id}-help`}
                  className={isError ? "text-sm font-medium text-destructive" : "text-sm text-muted-foreground"}
                >
                  {isError ? t("fieldError") : t("fieldHint")}
                </p>
              </div>
            );
          })}
        </div>
      </StyleGuideSection>

      <StyleGuideSection id="google-login" title={t("sections.googleLogin")}>
        <GoogleLoginSample />
      </StyleGuideSection>

      <StyleGuideSection id="alerts" title={t("sections.alerts")}>
        <div className="grid gap-4 md:grid-cols-3">
          <Alert>
            <AlertTitle>{t("alertSamples.defaultTitle")}</AlertTitle>
            <AlertDescription className="text-muted-foreground">{t("alertSamples.defaultBody")}</AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <AlertTitle>{t("alertSamples.destructiveTitle")}</AlertTitle>
            <AlertDescription>{t("alertSamples.destructiveBody")}</AlertDescription>
          </Alert>
          <Alert variant="success">
            <AlertTitle>{t("alertSamples.successTitle")}</AlertTitle>
            <AlertDescription>{t("alertSamples.successBody")}</AlertDescription>
          </Alert>
        </div>
      </StyleGuideSection>

      <StyleGuideSection id="connection" title={t("sections.connection")}>
        <div className="flex max-w-md flex-col gap-3">
          <StyleGuideSubheading>{t("connectionSamples.toast")}</StyleGuideSubheading>
          {/* Its own provider and an in-page viewport, so the sample sits here instead of the corner. */}
          <ToastProvider>
            <OfflineSubmitToast preview />
            <ToastViewport data-slot="offline-toast-sample" className="static inset-auto max-h-none sm:w-96" />
          </ToastProvider>
        </div>
        <div className="flex flex-col gap-3">
          <StyleGuideSubheading>{t("connectionSamples.notice")}</StyleGuideSubheading>
          <OfflineNotice preview />
        </div>
      </StyleGuideSection>

      <StyleGuideSection id="cards" title={t("sections.cards")}>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{t("cardSamples.title")}</CardTitle>
              <CardDescription>{t("cardSamples.description")}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="leading-relaxed">{t("cardSamples.body")}</p>
            </CardContent>
            <CardFooter>
              <Button asChild>
                <Link href="/shop">{t("sampleButton")}</Link>
              </Button>
            </CardFooter>
          </Card>
          <Card className="pt-0 sm:pt-0">
            <div className="relative aspect-[16/9] overflow-hidden">
              <Image
                src={HOME_HERO.image}
                alt={tHero("alt")}
                fill
                sizes="(min-width: 768px) 36rem, 100vw"
                className="object-cover"
              />
            </div>
            <CardHeader>
              <CardTitle>{t("cardSamples.photoTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="leading-relaxed text-muted-foreground">{t("cardSamples.photoBody")}</p>
            </CardContent>
          </Card>
        </div>
      </StyleGuideSection>

      {/* 024 contracts/pieces.md "Kraft tag": normal, small, sold out. */}
      <StyleGuideSection id="kraft-tag" title={t("sections.kraftTag")}>
        <div className="flex flex-wrap items-center gap-4">
          <span data-sample="kraft-normal" className="contents">
            <KraftTag>
              <Price amountMinor={SAMPLE_PRODUCTS[0].priceMinor} />
            </KraftTag>
          </span>
          <span data-sample="kraft-small" className="contents">
            <KraftTag size="small">
              <Price amountMinor={SAMPLE_PRODUCTS[0].priceMinor} />
            </KraftTag>
          </span>
          <span data-sample="kraft-sold-out" className="contents">
            <KraftTag size="small" soldOut />
          </span>
        </div>
      </StyleGuideSection>

      <StyleGuideSection id="product-card" title={t("sections.productCard")}>
        <ul className="grid max-w-xl grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6">
          {SAMPLE_PRODUCTS.map((product) => (
            <li key={product.slug} className="min-w-0">
              <ProductCard product={localizeProductCard(product, locale)} />
            </li>
          ))}
        </ul>
      </StyleGuideSection>

      {/* The page opening with and without its path and lead (024 research R17). It runs to the
          page's edges on its real pages, so the samples sit in a frame here. */}
      <StyleGuideSection id="page-opening" title={t("sections.pageOpening")}>
        <div className="flex flex-col gap-6">
          <div data-sample="opening-full" className="overflow-hidden rounded-md">
            <PageOpening
              id="style-guide-opening-full"
              title={tShop("title")}
              lead={tShop("intro")}
              crumbs={[{ href: "/shop", label: tShop("title") }, { label: tNav("occasions") }]}
            />
          </div>
          <div data-sample="opening-plain" className="overflow-hidden rounded-md">
            <PageOpening id="style-guide-opening-plain" title={tShop("title")} />
          </div>
        </div>
      </StyleGuideSection>

      <StyleGuideSection id="shelf" title={t("sections.shelf")}>
        <ShelfSample />
      </StyleGuideSection>

      <StyleGuideSection id="listing" title={t("sections.listing")}>
        <div className="flex flex-col gap-8">
          {/* The tabs sit on the dark opening (026). */}
          <div data-ground="dark" className="overflow-hidden rounded-md bg-pomegranate px-4 pt-2 text-paper lg:px-10">
            <CategoryNav
              label={t("sections.listing")}
              listId="style-guide-tabs"
              currentSlug={CATEGORY_SEEDS[0].slug}
              categories={CATEGORY_SEEDS.map((category, index) => ({
                slug: category.slug,
                name: localizeName(category, locale),
                count: { value: formatCount(format, index + 3), heard: formatCount(format, index + 3) },
              }))}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <ChipLink href="/shop">{tShop("title")}</ChipLink>
            <ChipCheckbox id="style-guide-chip" color="pink" defaultChecked>
              {tColors("pink")}
            </ChipCheckbox>
          </div>
          <div className="lg:max-w-[620px]">
            <SameDayTile />
          </div>
          <ListingSort query={LISTING_QUERY} basePath="/shop" idPrefix="style-guide" />
          <ListingPagination basePath="/shop" query={LISTING_QUERY} window={LISTING_WINDOW} />
          <div className="max-w-md">
            {/* Its own morph name: the same product's card is on this page too. */}
            <ProductGallery
              productSlug="style-guide-sample"
              images={SAMPLE_PRODUCTS[0].images.map((image) => ({
                path: image.path,
                alt: locale === "ar" ? image.altAr : image.altEn,
              }))}
            />
          </div>
        </div>
      </StyleGuideSection>

      <StyleGuideSection id="flower-facts" title={t("sections.flowerInfo")}>
        <FlowerInfo info={localizeFlowerInfo(SAMPLE_PRODUCTS[0], locale)} />
      </StyleGuideSection>

      <StyleGuideSection id="brand" title={t("sections.brand")}>
        <div className="flex flex-col items-center gap-10 rounded-md border border-border bg-muted px-6 py-10 lg:flex-row lg:justify-around">
          <div data-ground="dark" className="rounded-md bg-pomegranate px-6 py-4">
            <Link href="/" className="inline-flex min-h-11 items-center">
              <SiteLogo />
            </Link>
          </div>
          <div data-ground="dark" data-sample="arch-dark" className="flex items-center gap-6 rounded-md bg-pomegranate px-6 py-4">
            <ArchMark open={0} height={34} className="text-gold" />
            <ArchMark height={34} className="text-gold" />
          </div>
          <div data-sample="arch-light" className="flex items-center gap-6">
            <ArchMark open={0} height={34} className="text-primary" />
            <ArchMark height={34} className="text-primary" />
          </div>
        </div>
        <p className="mt-4 text-muted-foreground">{t("brandNote")}</p>
        <StyleGuideSubheading>{t("occasionPhotos")}</StyleGuideSubheading>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {OCCASION_SLUGS.map((slug) => (
            <li key={slug} className="relative aspect-[4/5] overflow-hidden rounded-sm bg-muted">
              <Image
                src={OCCASION_PHOTOS[slug]}
                alt={tOccasions(`photoAlt.${OCCASION_PHOTO_ALT_KEYS[slug]}`)}
                fill
                sizes="(min-width: 640px) 25vw, 50vw"
                className="object-cover"
              />
            </li>
          ))}
        </ul>
      </StyleGuideSection>

      <StyleGuideSection id="product-colors" title={t("sections.productColors")}>
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          {COLOR_KEYS.map((color) => (
            <li key={color} className="flex items-center gap-2 text-foreground">
              <ProductColorSwatch color={color} />
              <span>{tColors(color)}</span>
            </li>
          ))}
        </ul>
      </StyleGuideSection>

      <StyleGuideSection id="sheet" title={t("sections.sheet")}>
        <SheetSample
          openLabel={t("sheetSample.open")}
          closeLabel={t("sheetSample.close")}
          title={t("sheetSample.title")}
          body={t("sheetSample.body")}
          actionLabel={t("sheetSample.action")}
        />
      </StyleGuideSection>

      <StyleGuideSection id="dialog" title={t("sections.dialog")}>
        <DialogSample
          openLabel={t("dialogSample.open")}
          closeLabel={t("dialogSample.close")}
          title={t("dialogSample.title")}
          body={t("dialogSample.body")}
        />
      </StyleGuideSection>

      <StyleGuideSection id="cart" title={t("sections.cart")}>
        <CartSample
          productName={t("cartSample.productName")}
          toastLabel={t("cartSample.toast")}
          errorLabel={t("cartSample.error")}
        />
        <StyleGuideSubheading>{t("cartSample.lineNote")}</StyleGuideSubheading>
        {/* A look-alike of a cart line with sample data; the real one posts Server Actions. */}
        <div className="flex max-w-xl gap-4 border-y border-border py-5">
          <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-sm bg-muted sm:w-24">
            <Image
              src={CART_SAMPLE.images[0].path}
              alt={locale === "ar" ? CART_SAMPLE.images[0].altAr : CART_SAMPLE.images[0].altEn}
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <div className="flex flex-col gap-1">
              <p className="font-display text-xl text-foreground">{t("cartSample.productName")}</p>
              <Price amountMinor={CART_SAMPLE.priceMinor} className="text-sm text-muted-foreground" />
            </div>
            <Price amountMinor={CART_SAMPLE.priceMinor * 2} className="text-lg text-foreground" />
          </div>
        </div>
      </StyleGuideSection>

      <StyleGuideSection id="checkout" title={t("sections.checkout")}>
        <div data-ground="dark" className="rounded-md bg-pomegranate px-6 pt-2 pb-6 text-paper">
          <CheckoutSteps current="review" />
        </div>
        <CheckoutSample
          dateHint={tDate("hintClosed")}
          choice={{ name: tPay("cashOption"), note: tPay("nothingDue") }}
          giftMessage={t("checkoutSample.giftMessage")}
        />
        <StyleGuideSubheading>{t("checkoutSample.progressNote")}</StyleGuideSubheading>
        <div className="rounded-md border border-pomegranate/10 bg-card px-6 py-7">
          <OrderTimeline timeline={SAMPLE_TIMELINE} expected={{ date: formatDeliveryDate(format, "2026-12-24"), slot: null }} />
        </div>
        <StyleGuideSubheading>{t("checkoutSample.statusNote")}</StyleGuideSubheading>
        <div className="flex flex-wrap gap-3">
          <OrderStatusBadge status="PENDING" />
          <OrderStatusBadge status="PREPARING" />
          <OrderStatusBadge status="OUT_FOR_DELIVERY" />
          <OrderStatusBadge status="DELIVERED" />
          <OrderStatusBadge status="CANCELLED" />
        </div>
        <div className="max-w-xl">
          <OrderLimitNotice kind="pendingLimit" />
        </div>
        {/* A zero fee reads "Free delivery" (specs/012-delivery-slots-fee FR-012). */}
        <div className="max-w-md">
          <SummaryTag heading={tCheckoutCart("heading")} headingId="style-guide-tag">
            <CheckoutCartList
              cart={{
                lines: [
                  {
                    slug: CART_SAMPLE.slug,
                    name: t("cartSample.productName"),
                    categoryName: localizeName(CATEGORY_SEEDS[0], locale),
                    mainImage: {
                      path: CART_SAMPLE.images[0].path,
                      alt: locale === "ar" ? CART_SAMPLE.images[0].altAr : CART_SAMPLE.images[0].altEn,
                    },
                    unitPriceMinor: CART_SAMPLE.priceMinor,
                    quantity: 2,
                    lineTotalMinor: CART_SAMPLE.priceMinor * 2,
                    availability: { kind: "ok" },
                  },
                ],
              }}
            />
            <DeliveryCharges
              totals={{
                subtotalMinor: CART_SAMPLE.priceMinor * 2,
                discountMinor: 0,
                deliveryFeeMinor: 0,
                totalMinor: CART_SAMPLE.priceMinor * 2,
              }}
              currency={env.STORE_CURRENCY}
              totalSlot="style-guide-total"
              className="mt-[14px]"
            />
          </SummaryTag>
        </div>
        <StyleGuideSubheading>{t("checkoutSample.summaryNote")}</StyleGuideSubheading>
        {/* Sample props only: the real panel reads the customer's draft. */}
        <div className="max-w-3xl">
          <OrderSummary
            details={{
              recipientName: t("checkoutSample.recipientName"),
              recipientPhone: "+966501234567",
              addressStreet: t("checkoutSample.street"),
              addressArea: t("checkoutSample.area"),
              addressCity: t("checkoutSample.city"),
              addressNotes: null,
              deliveryDate: "2026-12-24",
              slot: { key: "AFTERNOON", startMinute: 720, endMinute: 960 },
              giftMessage: t("checkoutSample.giftMessage"),
            }}
          />
        </div>
      </StyleGuideSection>

      <StyleGuideSection id="account" title={t("sections.account")}>
        <AccountSample product={localizeProductCard(SAMPLE_PRODUCTS[0], locale)} currency={env.STORE_CURRENCY} />
      </StyleGuideSection>

      {/* specs/022-admin-dashboard contracts/ui.md */}
      <StyleGuideSection id="dashboard" title={t("sections.dashboard")}>
        <DashboardSample locale={locale} />
      </StyleGuideSection>

      <StyleGuideSection id="admin-pages" title={t("sections.adminPages")}>
        <AdminSample products={SAMPLE_PRODUCTS.map((product) => localizeProductCard(product, locale))} />
      </StyleGuideSection>
    </div>
  );
}
