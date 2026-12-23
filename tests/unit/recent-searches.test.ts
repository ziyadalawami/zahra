import { afterEach, describe, expect, it, vi } from "vitest";
import {
  addRecentSearch,
  clearRecentSearches,
  parseRecentSearches,
  readRecentSearches,
  RECENT_SEARCHES_KEY,
  saveRecentSearch,
} from "@/lib/search/recent-searches";

// specs/026-shop-and-product FR-031, data-model.md §3.

describe("recent searches", () => {
  it("puts the newest first and keeps five", () => {
    const list = ["a1", "b2", "c3", "d4", "e5", "f6"].reduce<string[]>(addRecentSearch, []);
    expect(list).toEqual(["f6", "e5", "d4", "c3", "b2"]);
  });

  it("keeps the same search once and moves it first", () => {
    expect(addRecentSearch(["roses", "Tulip"], " tulip ")).toEqual(["tulip", "roses"]);
    expect(addRecentSearch(["وردة"], "ورده")).toEqual(["ورده"]);
  });

  it("refuses empty and too long texts", () => {
    expect(addRecentSearch(["roses"], "   ")).toEqual(["roses"]);
    expect(addRecentSearch(["roses"], "a".repeat(101))).toEqual(["roses"]);
    expect(addRecentSearch([], "a".repeat(100))).toHaveLength(1);
  });

  it("reads anything that isn't a list of texts as empty", () => {
    for (const raw of [null, "", "nonsense", "{}", "7", '["roses", 3]', "null"]) {
      expect(parseRecentSearches(raw)).toEqual([]);
    }
    expect(parseRecentSearches('["roses","tulip"]')).toEqual(["roses", "tulip"]);
  });
});

describe("recent searches in the browser", () => {
  afterEach(() => vi.unstubAllGlobals());

  function stubStorage(storage: unknown) {
    vi.stubGlobal("window", { localStorage: storage });
  }

  it("saves and clears", () => {
    const store = new Map<string, string>();
    stubStorage({
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    });
    saveRecentSearch("roses");
    saveRecentSearch("tulip");
    expect(store.get(RECENT_SEARCHES_KEY)).toBe('["tulip","roses"]');
    clearRecentSearches();
    expect(readRecentSearches()).toBeNull();
  });

  it("ignores blocked storage", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    stubStorage({ getItem: blocked, setItem: blocked, removeItem: blocked });
    expect(readRecentSearches()).toBeNull();
    expect(() => saveRecentSearch("roses")).not.toThrow();
    expect(() => clearRecentSearches()).not.toThrow();
  });
});
