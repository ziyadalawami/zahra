import type { NextRequest } from "next/server";
import { z } from "zod";
import { routing } from "@/i18n/routing";
import { normalizeSearchText } from "@/lib/catalog/search-text";
import { SEARCH_MAX_LENGTH, SEARCH_MIN_LENGTH } from "@/lib/catalog/shop-query";
import { logSearchFailure } from "@/lib/search/log";
import { searchProducts } from "@/lib/search/search-products";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "private, no-store" };

const inputSchema = z.object({
  locale: z.enum(routing.locales),
  q: z
    .string()
    .trim()
    .min(1)
    .max(SEARCH_MAX_LENGTH)
    .refine((text) => normalizeSearchText(text).length >= SEARCH_MIN_LENGTH),
});

/**
 * Live search for the header's search panel (specs/026-shop-and-product contracts/search-api.md):
 * read only, public, no session. Other methods get Next's automatic 405.
 */
export async function GET(request: NextRequest): Promise<Response> {
  const params = request.nextUrl.searchParams;
  const input = inputSchema.safeParse({ locale: params.get("locale"), q: params.get("q") });
  if (!input.success) return Response.json({ error: "invalid" }, { status: 400, headers: NO_STORE });
  try {
    const answer = await searchProducts(input.data.locale, input.data.q);
    return Response.json(answer, { headers: NO_STORE });
  } catch (error) {
    logSearchFailure(error);
    return Response.json({ error: "unexpected" }, { status: 500, headers: NO_STORE });
  }
}
