import { describeError } from "@/lib/auth/log";

/**
 * One-line JSON log for the live search (specs/026-shop-and-product contracts/search-api.md). Only
 * the reason: never what was searched for.
 */
export function logSearchFailure(error: unknown): void {
  console.warn(
    JSON.stringify({ scope: "search", event: "unexpected error", outcome: "failure", reason: describeError(error) }),
  );
}
