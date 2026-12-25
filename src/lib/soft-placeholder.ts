import type { StaticImageData } from "next/image";

type SoftPlaceholder = `data:image/${string}` | "blur";

function isDataUrl(url: string | undefined): url is `data:image/${string}` {
  return url?.startsWith("data:image/") ?? false;
}

/**
 * The soft stand-in a photo shows until it has loaded: its own tiny copy, stretched. Use it instead
 * of `placeholder="blur"`, which puts a live SVG blur the size of the photo over that copy. Firefox
 * paints that filter on the thread that scrolls the page: on the home page it froze the first
 * seconds for 3.5 s in all (measured 2026-12-25, specs/030-home-depth-motion research R16). Without a
 * tiny copy inside the page, `blur` is the plain address of one and has no filter either.
 */
export function softPlaceholder({ blurDataURL }: StaticImageData): SoftPlaceholder {
  return isDataUrl(blurDataURL) ? blurDataURL : "blur";
}
