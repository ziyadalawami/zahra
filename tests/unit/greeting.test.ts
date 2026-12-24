import { describe, expect, it } from "vitest";
import { greetingFor } from "@/lib/admin/greeting";

/** specs/029-admin-pages FR-023: morning from 5:00, afternoon from 12:00, evening from 17:00. */
describe("greetingFor", () => {
  it.each([
    ["4:59", 4 * 60 + 59, "evening"],
    ["5:00", 5 * 60, "morning"],
    ["11:59", 11 * 60 + 59, "morning"],
    ["12:00", 12 * 60, "afternoon"],
    ["16:59", 16 * 60 + 59, "afternoon"],
    ["17:00", 17 * 60, "evening"],
    ["midnight", 0, "evening"],
  ] as const)("%s", (_name, minute, expected) => {
    expect(greetingFor(minute)).toBe(expected);
  });
});
