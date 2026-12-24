import { normalizeSearchText } from "@/lib/catalog/search-text";
import { SEARCH_MAX_LENGTH } from "@/lib/catalog/shop-query";

/**
 * The shopper's recent searches (specs/026-shop-and-product FR-031, research R11, data-model §3).
 * They live in this browser only and are never sent to the store. One list serves both languages.
 * Storage can be missing, full or blocked: every error reads as "no recent searches".
 */
export const RECENT_SEARCHES_KEY = "zahra-recent-searches";
export const RECENT_SEARCHES_MAX = 5;

/** Usable texts only, the same text once, newest first. */
function clean(texts: readonly unknown[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of texts) {
    if (typeof item !== "string") continue;
    const text = item.trim();
    const key = normalizeSearchText(text);
    if (!key || text.length > SEARCH_MAX_LENGTH || seen.has(key)) continue;
    seen.add(key);
    result.push(text);
    if (result.length === RECENT_SEARCHES_MAX) break;
  }
  return result;
}

/** Reads the stored value; anything that isn't a list of texts is an empty list. */
export function parseRecentSearches(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) && value.every((item) => typeof item === "string") ? clean(value) : [];
  } catch {
    return [];
  }
}

/** The list with this search first. */
export function addRecentSearch(list: readonly string[], text: string): string[] {
  return clean([text, ...list]);
}

const listeners = new Set<() => void>();

function changed(): void {
  for (const listener of listeners) listener();
}

/** For `useSyncExternalStore`: hears changes from this tab and from other tabs. */
export function subscribeRecentSearches(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The stored text, or null when there is none or storage can't be read. */
export function readRecentSearches(): string | null {
  try {
    return window.localStorage.getItem(RECENT_SEARCHES_KEY);
  } catch {
    return null;
  }
}

export function saveRecentSearch(text: string): void {
  try {
    const next = addRecentSearch(parseRecentSearches(readRecentSearches()), text);
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
  } catch {
    return;
  }
  changed();
}

export function clearRecentSearches(): void {
  try {
    window.localStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch {
    return;
  }
  changed();
}
