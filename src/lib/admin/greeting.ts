export type GreetingKey = "morning" | "afternoon" | "evening";

const MORNING_FROM = 5 * 60;
const AFTERNOON_FROM = 12 * 60;
const EVENING_FROM = 17 * 60;

/** The dashboard's greeting for a minute of the store's day (specs/029-admin-pages FR-023). */
export function greetingFor(minute: number): GreetingKey {
  if (minute < MORNING_FROM || minute >= EVENING_FROM) return "evening";
  return minute < AFTERNOON_FROM ? "morning" : "afternoon";
}
