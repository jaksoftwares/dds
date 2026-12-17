import { test } from "node:test";
import assert from "node:assert/strict";
import { generateSlots, type WeeklyRule } from "./slots";
import { nairobiInstant, nairobiMinute, nairobiDate, weekdayOf, formatNairobiTime } from "./time";

const settings = { slotMinutes: 30, bufferMinutes: 10, minNoticeHours: 24, maxDaysAhead: 60 };
// Monday to Friday 08:00-17:00, Saturday 09:00-17:00.
const rules: WeeklyRule[] = [
  ...[1, 2, 3, 4, 5].map((weekday) => ({ weekday, startMinute: 480, endMinute: 1020 })),
  { weekday: 6, startMinute: 540, endMinute: 1020 },
];
// "Today" is Monday 2027-01-04 at 00:00 Nairobi. Plenty of notice for next week.
const today = "2027-01-04";
const now = nairobiInstant(today, 0);
const times = (slots: { startsAt: Date }[]) => slots.map((s) => formatNairobiTime(s.startsAt));

test("a weekday offers slots from opening to the last slot that ends before closing", () => {
  const slots = generateSlots({ date: "2027-01-11", today, now, settings, rules, blocks: [], bookings: [] });
  const first = slots[0];
  const last = slots[slots.length - 1];
  assert.equal(formatNairobiTime(first.startsAt), "08:00");
  assert.equal(formatNairobiTime(last.endsAt), "16:30");
  assert.ok(last.endsAt.getTime() <= nairobiInstant("2027-01-11", 17 * 60).getTime());
});

test("slots step by slot length plus buffer (30 + 10 = 40 minutes)", () => {
  const slots = generateSlots({ date: "2027-01-11", today, now, settings, rules, blocks: [], bookings: [] });
  assert.equal(formatNairobiTime(slots[1].startsAt), "08:40");
  assert.equal(slots[1].startsAt.getTime() - slots[0].startsAt.getTime(), 40 * 60 * 1000);
});

test("Saturday opens at 09:00 and Sunday offers nothing", () => {
  const sat = generateSlots({ date: "2027-01-09", today, now, settings, rules, blocks: [], bookings: [] });
  assert.equal(weekdayOf("2027-01-09"), 6);
  assert.equal(formatNairobiTime(sat[0].startsAt), "09:00");
  const sun = generateSlots({ date: "2027-01-10", today, now, settings, rules, blocks: [], bookings: [] });
  assert.deepEqual(sun, []);
});

test("minimum notice removes slots starting too soon", () => {
  // Now is Monday 10:00 Nairobi. Same-day slots need 24h notice, so none today.
  const laterNow = nairobiInstant(today, 10 * 60);
  const same = generateSlots({ date: today, today, now: laterNow, settings, rules, blocks: [], bookings: [] });
  assert.deepEqual(same, []);
  // Tomorrow 10:00 gives notice for the slots from 10:00 on the next day only if 24h has passed.
  const next = generateSlots({ date: "2027-01-05", today, now: laterNow, settings, rules, blocks: [], bookings: [] });
  assert.equal(formatNairobiTime(next[0].startsAt), "10:00");
});

test("an availability block removes every slot it overlaps", () => {
  const blocks = [{ startsAt: nairobiInstant("2027-01-11", 9 * 60), endsAt: nairobiInstant("2027-01-11", 10 * 60) }];
  const slots = generateSlots({ date: "2027-01-11", today, now, settings, rules, blocks, bookings: [] });
  const starts = times(slots);
  assert.ok(!starts.includes("09:00"));
  assert.ok(!starts.includes("09:20"));
  assert.ok(starts.includes("10:00"));
});

// The grid for a weekday starts at 08:00 and steps by 40 minutes: 08:00, 08:40, 09:20, 10:00 ...
test("a confirmed booking removes its own slot and the open slot whose buffer would touch it", () => {
  // Booking 09:20-09:50, blocked until 10:00 (buffer after).
  const bookings = [
    { startsAt: nairobiInstant("2027-01-11", 9 * 60 + 20), blockedUntil: nairobiInstant("2027-01-11", 10 * 60) },
  ];
  const starts = times(generateSlots({ date: "2027-01-11", today, now, settings, rules, blocks: [], bookings }));
  assert.ok(!starts.includes("09:20"), "the booked slot is gone");
  assert.ok(starts.includes("08:40"), "08:40 ends at 09:10, leaving the 10 minute buffer before 09:20");
  assert.ok(starts.includes("10:00"), "10:00 starts exactly when the buffer ends");
});

test("an off-grid booking removes the grid slot whose buffer would run into it", () => {
  // Booking 09:10-09:40, blocked until 09:50. The 08:40 slot would end at 09:10 with no buffer.
  const bookings = [
    { startsAt: nairobiInstant("2027-01-11", 9 * 60 + 10), blockedUntil: nairobiInstant("2027-01-11", 9 * 60 + 50) },
  ];
  const starts = times(generateSlots({ date: "2027-01-11", today, now, settings, rules, blocks: [], bookings }));
  assert.ok(!starts.includes("08:40"));
  assert.ok(!starts.includes("09:20"));
  assert.ok(starts.includes("08:00"));
});

test("excludeBookingId ignores that booking, so a reschedule can reuse its own slot", () => {
  const bookings = [
    { id: "a", startsAt: nairobiInstant("2027-01-11", 9 * 60 + 20), blockedUntil: nairobiInstant("2027-01-11", 10 * 60) },
  ];
  const starts = times(
    generateSlots({ date: "2027-01-11", today, now, settings, rules, blocks: [], bookings, excludeBookingId: "a" })
  );
  assert.ok(starts.includes("09:20"));
});

test("dates beyond the booking horizon offer nothing", () => {
  const far = generateSlots({ date: "2027-04-01", today, now, settings, rules, blocks: [], bookings: [] });
  assert.deepEqual(far, []);
  const past = generateSlots({ date: "2027-01-03", today, now, settings, rules, blocks: [], bookings: [] });
  assert.deepEqual(past, []);
});

test("Nairobi time: an instant is reported in Nairobi's day and minute", () => {
  const s = nairobiInstant("2027-01-11", 8 * 60);
  assert.equal(nairobiDate(s), "2027-01-11");
  assert.equal(nairobiMinute(s), 480);
  assert.equal(s.toISOString(), "2027-01-11T05:00:00.000Z");
});
