import { describe, expect, it } from "vitest";
import { findMatch, normalizeSearchText } from "@/lib/catalog/search-text";

// specs/005-shop-discovery FR-012, research R4.

describe("normalizeSearchText", () => {
  it("lowercases Latin text", () => {
    expect(normalizeSearchText("TULIP Carnival")).toBe("tulip carnival");
  });

  it("removes Arabic short vowels and marks", () => {
    expect(normalizeSearchText("تُولِيب")).toBe(normalizeSearchText("توليب"));
    expect(normalizeSearchText("وَرْدَةٌ")).toBe(normalizeSearchText("وردة"));
  });

  it("treats every alef form as plain alef", () => {
    for (const word of ["أزهار", "إزهار", "آزهار", "ٱزهار"]) {
      expect(normalizeSearchText(word)).toBe("ازهار");
    }
  });

  it("treats ta marbuta as ha and alef maqsura as ya", () => {
    expect(normalizeSearchText("وردة")).toBe(normalizeSearchText("ورده"));
    expect(normalizeSearchText("زهرى")).toBe(normalizeSearchText("زهري"));
  });

  it("removes tatweel", () => {
    expect(normalizeSearchText("ورـــد")).toBe("ورد");
  });

  it("collapses whitespace and trims", () => {
    expect(normalizeSearchText("  rose \t  garden\n")).toBe("rose garden");
  });

  it("leaves symbols as plain characters", () => {
    expect(normalizeSearchText("50% <b>_x")).toBe("50% <b>_x");
  });
});

// specs/026-shop-and-product research R9: which part of the name the search panel marks.
describe("findMatch", () => {
  const marked = (name: string, query: string) => {
    const match = findMatch(name, query);
    return match && name.slice(match.start, match.end);
  };

  it("finds the search whatever its case, and inside a word", () => {
    expect(findMatch("Tulip Carnival", "tulip")).toEqual({ start: 0, end: 5 });
    expect(marked("Sunset Tulips", "TULIP")).toBe("Tulip");
  });

  it("marks Arabic words written with marks, tatweel or other letter forms", () => {
    expect(marked("باقة تُولِيب زاهية", "توليب")).toBe("تُولِيب");
    expect(marked("ورـــد أحمر", "ورد احمر")).toBe("ورـــد أحمر");
    expect(marked("وردة", "ورده")).toBe("وردة");
  });

  it("reads repeated spaces as one", () => {
    expect(marked("Blush  Rose Posy", "blush rose")).toBe("Blush  Rose");
    expect(marked("Blush Rose Posy", "  rose   posy ")).toBe("Rose Posy");
  });

  it("finds nothing when the match is only in the other language, or the search is empty", () => {
    expect(findMatch("Tulip Carnival", "توليب")).toBeNull();
    expect(findMatch("Tulip Carnival", "  ")).toBeNull();
  });
});
