import Image from "next/image";
import { Price } from "@/components/catalog/price";
import { Link } from "@/i18n/navigation";
import type { CartLineView } from "@/lib/cart/localize-cart";
import { CartLineShell } from "./cart-line-shell";

/**
 * A line on the cart page (specs/006-shopping-cart contracts/ui-cart.md "CartLine";
 * specs/027-cart-and-checkout FR-013): the photo and
 * prices are rendered here on the server; the name and forms live in `CartLineShell`. The photo link
 * is hidden from assistive tech and the tab order because the name links to the same page. `eager`
 * is for the lines on the first screen, whose photos are the page's largest paint (027 SC-008).
 */
export function CartLine({ line, eager = false }: { line: CartLineView; eager?: boolean }) {
  return (
    <CartLineShell
      slug={line.slug}
      name={line.name}
      quantity={line.quantity}
      availability={line.availability}
      category={line.categoryName}
      unitPrice={<Price amountMinor={line.unitPriceMinor} />}
      lineTotal={<Price amountMinor={line.lineTotalMinor} />}
      photo={
        <Link
          href={`/products/${line.slug}`}
          tabIndex={-1}
          aria-hidden="true"
          className="block"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-photo-ground">
            {line.mainImage ? (
              <Image src={line.mainImage.path} alt={line.mainImage.alt} fill loading={eager ? "eager" : "lazy"} sizes="(min-width: 1024px) 112px, 88px" className="object-cover" />
            ) : null}
          </div>
        </Link>
      }
    />
  );
}
