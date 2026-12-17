import { addDays, nairobiInstant, weekdayOf } from "./time";

export type SlotSettings = {
  slotMinutes: number;
  bufferMinutes: number;
  minNoticeHours: number;
  maxDaysAhead: number;
};

export type WeeklyRule = { weekday: number; startMinute: number; endMinute: number };

export type Period = { startsAt: Date; endsAt: Date };

/** A confirmed booking. blockedUntil = end plus buffer. */
export type BookedPeriod = { id?: string; startsAt: Date; blockedUntil: Date };

export type Slot = { startsAt: Date; endsAt: Date };

const MIN = 60 * 1000;

/**
 * Open slots for one Nairobi calendar date. Pure: all data is passed in, so
 * the rules can be tested without a database.
 *
 * A slot is offered when:
 *  - the date is today or later, and within maxDaysAhead;
 *  - it falls inside a weekly window and ends before that window closes;
 *  - it starts at least minNoticeHours from now;
 *  - it does not overlap an availability block;
 *  - it, with its buffer, does not overlap a confirmed booking (its buffer too).
 *
 * Slots step by slot length plus buffer, so offered slots never sit closer
 * than the buffer to each other. The database constraint enforces the same
 * rule for concurrent requests.
 */
export function generateSlots(input: {
  date: string;
  today: string;
  now: Date;
  settings: SlotSettings;
  rules: WeeklyRule[];
  blocks: Period[];
  bookings: BookedPeriod[];
  excludeBookingId?: string;
}): Slot[] {
  const { date, today, now, settings, rules, blocks, bookings, excludeBookingId } = input;
  const { slotMinutes, bufferMinutes, minNoticeHours, maxDaysAhead } = settings;

  if (date < today || date > addDays(today, maxDaysAhead)) return [];

  const weekday = weekdayOf(date);
  const earliest = now.getTime() + minNoticeHours * 60 * MIN;
  const slotMs = slotMinutes * MIN;
  const bufferMs = bufferMinutes * MIN;
  const step = slotMinutes + bufferMinutes;
  const active = excludeBookingId ? bookings.filter((b) => b.id !== excludeBookingId) : bookings;
  const slots: Slot[] = [];

  for (const rule of rules.filter((r) => r.weekday === weekday)) {
    for (let minute = rule.startMinute; minute + slotMinutes <= rule.endMinute; minute += step) {
      const startsAt = nairobiInstant(date, minute);
      const endsAt = new Date(startsAt.getTime() + slotMs);
      const start = startsAt.getTime();
      const end = endsAt.getTime();

      if (start < earliest) continue;

      const blocked = blocks.some(
        (b) => start < b.endsAt.getTime() && b.startsAt.getTime() < end
      );
      if (blocked) continue;

      // Our own buffer must not reach into a booking, and the booking's buffer must not reach into us.
      const clashes = active.some(
        (b) => start < b.blockedUntil.getTime() && b.startsAt.getTime() < end + bufferMs
      );
      if (clashes) continue;

      slots.push({ startsAt, endsAt });
    }
  }

  // Keep the list in time order even when windows overlap.
  return slots.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}
