import { describe, expect, it } from "vitest";
import { takesKey } from "@/lib/number-keys";

describe("takesKey", () => {
  it("takes digits in both scripts and refuses letters and signs in a count", () => {
    for (const key of ["7", "٧", "۷"]) expect(takesKey("numeric", key), key).toBe(true);
    for (const key of ["a", "ب", "-", ".", " ", "e"]) expect(takesKey("numeric", key), key).toBe(false);
  });

  it("also takes a decimal mark in money, and the usual marks in a phone number", () => {
    for (const key of [".", ",", "٫"]) expect(takesKey("decimal", key), key).toBe(true);
    for (const key of ["+", " ", "-"]) expect(takesKey("tel", key), key).toBe(true);
    expect(takesKey("decimal", "a")).toBe(false);
    for (const key of ["a", "(", "."]) expect(takesKey("tel", key), key).toBe(false);
  });

  it("leaves editing keys and other fields alone", () => {
    expect(takesKey("numeric", "Backspace")).toBe(true);
    expect(takesKey("numeric", "Enter")).toBe(true);
    expect(takesKey("", "a")).toBe(true);
  });
});
