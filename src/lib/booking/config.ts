// Settings the booking code relies on. Values are stored in booking_settings
// and editable in the admin, but these are the defaults used until then.
export const BOOKING_DEFAULTS = {
  slotMinutes: 30,
  bufferMinutes: 10,
  minNoticeHours: 24,
  maxDaysAhead: 60,
  cancelCutoffHours: 12,
} as const;

export const HOLD_MESSAGE = "That time was just taken. Please choose another time.";

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://dovepeaktechnologies.com").replace(/\/$/, "");
}
