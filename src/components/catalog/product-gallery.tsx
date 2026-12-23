"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { PRODUCT_MORPH_SHARE, PRODUCT_PHOTO_SIZES, productMorphName } from "@/lib/catalog/product-morph";
import { pressedPhotoFor } from "@/lib/catalog/pressed-photo";
import {
  ViewTransition,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
} from "react";
import type { ImageView } from "@/lib/catalog/localize";
import { cn } from "@/lib/utils";

type ProductGalleryProps = {
  images: readonly ImageView[];
  /** Names the first photo, so a card's photo morphs into it (`product-morph.ts`). */
  productSlug: string;
};

const subscribeNothing = () => () => {};

const PHOTO_BOX = "relative aspect-[4/5] overflow-hidden bg-photo-ground lg:rounded-lg";
const PHOTO_SIZES = PRODUCT_PHOTO_SIZES;
const NAV_BUTTON =
  "press-icon absolute top-1/2 hidden size-11 pointer-fine:inline-flex -translate-y-1/2 items-center justify-center rounded-full bg-card/80 backdrop-blur-sm text-foreground shadow-sm transition-[opacity,color] duration-150 hover:text-primary disabled:pointer-events-none disabled:opacity-0";

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Product photos (specs/010-product-extras US3, FR-015 to FR-019, research R4/R5; laid out as the
 * boards' gallery since 026, research R13). The large photo area is a native scroll-snap strip: swiping, stopping at both ends, vertical page
 * scrolling, the arrow keys (once focused) and the Arabic (RTL) order all come from the browser.
 * On phones it fills the width with bars under it; from `lg` a column of small photos stands
 * beside it, links to `#photo-n` that work before JavaScript. After hydration an IntersectionObserver
 * tracks the current photo, the small photos scroll only the strip, and changes made by the visitor
 * are announced. Photos only: zoom, video and
 * 360° views are out of scope.
 */
/** The first photo's box, named for the morph from the product's card. */
function MorphTarget({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={productMorphName(slug)} share={PRODUCT_MORPH_SHARE} default="none">
      {children}
    </ViewTransition>
  );
}

export function ProductGallery({ images, productSlug }: ProductGalleryProps) {
  const t = useTranslations("product.gallery");
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const stripRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);
  // Announce only after the visitor changes the photo, not on first render.
  const [announce, setAnnounce] = useState(false);
  const total = images.length;
  // Opened from a card: the card's photo, already loaded, sits under the first photo until the
  // larger one arrives, so the morph never lands on an empty frame (pressed-photo.ts). Same 4:5
  // box and centred cover as the card, so the two line up exactly.
  const underneath = pressedPhotoFor(productSlug);
  const firstPhotoStyle = underneath
    ? { backgroundImage: `url("${underneath}")`, backgroundSize: "cover", backgroundPosition: "center" }
    : undefined;

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || total < 2) return;
    const slides = [...strip.querySelectorAll<HTMLElement>("[data-slide-index]")];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.slideIndex);
          setSelected((current) => {
            if (current !== index) setAnnounce(true);
            return index;
          });
        }
      },
      { root: strip, threshold: 0.6 },
    );
    for (const slide of slides) observer.observe(slide);
    return () => observer.disconnect();
  }, [total]);

  /** Scrolls the strip (never the page) so photo `index` fills it, in either direction. */
  function scrollToPhoto(index: number) {
    const strip = stripRef.current;
    const slide = strip?.querySelector<HTMLElement>(`[data-slide-index="${index}"]`);
    if (!strip || !slide) return;
    const offset = slide.getBoundingClientRect().left - strip.getBoundingClientRect().left;
    strip.scrollTo({ left: strip.scrollLeft + offset, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  function handleThumbnailClick(event: MouseEvent<HTMLAnchorElement>, index: number) {
    // Without JavaScript the link jumps to the slide; here only the strip moves.
    event.preventDefault();
    scrollToPhoto(index);
  }

  if (total === 0) {
    return null;
  }

  if (total === 1) {
    const [only] = images;
    return (
      <div role="group" aria-label={t("label")} data-slot="product-gallery">
        <MorphTarget slug={productSlug}>
          <figure id="photo-1" className={PHOTO_BOX} style={firstPhotoStyle}>
            <Image
              src={only.path}
              alt={only.alt}
              data-slot="product-gallery-photo"
              fill
              sizes={PHOTO_SIZES}
              loading="eager"
              fetchPriority="high"
              className="object-cover"
            />
          </figure>
        </MorphTarget>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={t("label")}
      data-slot="product-gallery"
      className="lg:grid lg:grid-cols-[88px_minmax(0,1fr)] lg:gap-4"
    >
      {/* The small photos never make the row taller than the large one: past it they scroll. */}
      <div className="relative hidden lg:block">
        <ul className="scrollbar-none absolute inset-0 flex flex-col gap-3 overflow-y-auto">
          {images.map((image, index) => (
            <li key={image.path} className="shrink-0">
              <a
                href={`#photo-${index + 1}`}
                aria-label={t("showPhoto", { number: String(index + 1), total: String(total) })}
                aria-current={index === selected ? "true" : undefined}
                onClick={hydrated ? (event) => handleThumbnailClick(event, index) : undefined}
                data-slot="product-gallery-thumbnail"
                className="relative block h-[110px] w-[88px] overflow-hidden rounded-lg border border-transparent bg-photo-ground transition-colors duration-150 hover:border-ink/40 focus-visible:-outline-offset-2 aria-[current=true]:border-ink"
              >
                <Image src={image.path} alt={""} fill sizes="88px" className="object-cover" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative">
        <div
          ref={stripRef}
          role="region"
          aria-label={t("strip")}
          tabIndex={0}
          data-slot="product-gallery-strip"
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scrollbar-none focus-visible:-outline-offset-2 motion-safe:scroll-smooth lg:rounded-lg"
        >
          {images.map((image, index) => {
            const photo = (
              <div className={PHOTO_BOX} style={index === 0 ? firstPhotoStyle : undefined}>
                <Image
                  src={image.path}
                  alt={image.alt}
                  data-slot="product-gallery-photo"
                  fill
                  sizes={PHOTO_SIZES}
                  {...(index === 0 ? { loading: "eager", fetchPriority: "high" } : {})}
                  className="object-cover"
                />
              </div>
            );
            return (
              <figure
                key={image.path}
                id={`photo-${index + 1}`}
                data-slide-index={index}
                data-current={index === selected ? "true" : undefined}
                className="w-full shrink-0 snap-center"
              >
                {index === 0 ? <MorphTarget slug={productSlug}>{photo}</MorphTarget> : photo}
              </figure>
            );
          })}
        </div>
        {hydrated ? (
          // A mouse can't swipe, so narrow windows with one get arrows; wide ones have the small photos.
          <div className="lg:hidden">
            <button
              type="button"
              aria-label={t("previous")}
              disabled={selected === 0}
              onClick={() => scrollToPhoto(selected - 1)}
              data-slot="product-gallery-previous"
              className={cn(NAV_BUTTON, "start-2")}
            >
              <ChevronLeft aria-hidden="true" strokeWidth={1.25} className="size-5 rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              aria-label={t("next")}
              disabled={selected === total - 1}
              onClick={() => scrollToPhoto(selected + 1)}
              data-slot="product-gallery-next"
              className={cn(NAV_BUTTON, "end-2")}
            >
              <ChevronRight aria-hidden="true" strokeWidth={1.25} className="size-5 rtl:-scale-x-100" />
            </button>
          </div>
        ) : null}
      </div>
      {/* Phones: where the swipe is (board `.dots-ph`). */}
      <div aria-hidden="true" data-slot="product-gallery-dots" className="mt-3 flex justify-center gap-[6px] lg:hidden">
        {images.map((image, index) => (
          <span
            key={image.path}
            data-current={index === selected || undefined}
            className="h-1 w-[6px] rounded-[2px] bg-ink/30 data-current:w-[18px] data-current:bg-primary"
          />
        ))}
      </div>
      <p role="status" className="sr-only">
        {announce ? t("position", { current: String(selected + 1), total: String(total) }) : null}
      </p>
    </div>
  );
}
