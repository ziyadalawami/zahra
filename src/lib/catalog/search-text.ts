/**
 * Normalizes text for name search (specs/005-shop-discovery FR-012, research R4). Applied to
 * both product names and the visitor's query, so they compare in the same form:
 *
 * 1. Unicode NFKC, then lowercase.
 * 2. Arabic short vowels and marks (U+064B–U+065F, U+0670) and tatweel (U+0640) removed.
 * 3. Alef forms (أ إ آ ٱ) → ا, ta marbuta ة → ه, alef maqsura ى → ي.
 * 4. Runs of whitespace collapsed to one space, then trimmed.
 *
 * Pure and dependency-free: it runs on the server and in the browser (the filter count).
 */
const ARABIC_MARKS = /[ً-ٰٟـ]/g;
const ALEF_FORMS = /[أإآٱ]/g;
const WHITESPACE = /\s+/g;

export function normalizeSearchText(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(ARABIC_MARKS, "")
    .replace(ALEF_FORMS, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(WHITESPACE, " ")
    .trim();
}

/** Where a match sits in a name as written: `name.slice(start, end)`. */
export type TextMatch = { start: number; end: number };

/** A letter with the marks written on it. */
const LETTERS = /\P{M}\p{M}*|\p{M}+/gu;

/**
 * Finds a search in a name as it is written, so the panel can mark it (specs/026-shop-and-product
 * research R9). The name is normalized letter by letter, remembering where each piece came from,
 * so marks and letter forms the search ignores are still marked with their word. `null` when the
 * name doesn't hold the search, for example when it matched the product's other language.
 */
export function findMatch(name: string, query: string): TextMatch | null {
  const wanted = normalizeSearchText(query);
  if (!wanted) return null;
  let text = "";
  /** For each character of `text`: the letter it came from. */
  const sources: TextMatch[] = [];
  for (const { 0: letter, index } of name.matchAll(LETTERS)) {
    const isSpace = letter.trim() === "";
    const piece = isSpace ? " " : normalizeSearchText(letter);
    if (isSpace && (text === "" || text.endsWith(" "))) continue;
    text += piece;
    for (let i = 0; i < piece.length; i += 1) sources.push({ start: index, end: index + letter.length });
  }
  const at = text.indexOf(wanted);
  if (at === -1) return null;
  return { start: sources[at].start, end: sources[at + wanted.length - 1].end };
}
