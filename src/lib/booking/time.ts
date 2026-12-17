// All booking times are stored in UTC and shown in Africa/Nairobi (UTC+3, no
// daylight saving). Nairobi has no DST, so a fixed offset is exact.

export const NAIROBI_OFFSET_MIN = 180;
const DAY_MS = 24 * 60 * 60 * 1000;
const OFFSET_MS = NAIROBI_OFFSET_MIN * 60 * 1000;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isDateString(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const check = new Date(Date.UTC(y, m - 1, d));
  return check.getUTCFullYear() === y && check.getUTCMonth() === m - 1 && check.getUTCDate() === d;
}

/** The Nairobi calendar date (YYYY-MM-DD) for an instant. */
export function nairobiDate(instant: Date): string {
  return new Date(instant.getTime() + OFFSET_MS).toISOString().slice(0, 10);
}

/** Nairobi calendar date plus `days`. */
export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Weekday of a Nairobi calendar date: 0 = Sunday ... 6 = Saturday. */
export function weekdayOf(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Instant at `minute` minutes after midnight, Nairobi time, on a Nairobi date. */
export function nairobiInstant(dateStr: string, minute: number): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d) + minute * 60 * 1000 - OFFSET_MS);
}

/** Start and end (exclusive) of a Nairobi calendar date, as instants. */
export function nairobiDayBounds(dateStr: string): { start: Date; end: Date } {
  return { start: nairobiInstant(dateStr, 0), end: new Date(nairobiInstant(dateStr, 0).getTime() + DAY_MS) };
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Nairobi",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Nairobi",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** "Tuesday 14 January 2027" */
export function formatNairobiDate(instant: Date): string {
  return dateFormat.format(instant);
}

/** "09:30" in Nairobi time */
export function formatNairobiTime(instant: Date): string {
  return timeFormat.format(instant);
}

/** Minutes after midnight, Nairobi time, for an instant. */
export function nairobiMinute(instant: Date): number {
  const local = new Date(instant.getTime() + OFFSET_MS);
  return local.getUTCHours() * 60 + local.getUTCMinutes();
}
