// Needs DATABASE_URL. Checks the database guarantee that two confirmed bookings
// can never overlap, even when they are inserted at the same moment.
//   npm run test:db
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { nairobiInstant } from "./time";

const TEST_EMAIL = "concurrency@example.com";
// References are varchar(12). Keep them short.
const day = "2027-02-08";

function row(reference: string, startMinute: number, status: "confirmed" | "cancelled" = "confirmed") {
  const startsAt = nairobiInstant(day, startMinute);
  const endsAt = new Date(startsAt.getTime() + 30 * 60 * 1000);
  return {
    reference,
    status,
    startsAt,
    endsAt,
    blockedUntil: new Date(endsAt.getTime() + 10 * 60 * 1000),
    name: "Concurrency test",
    email: TEST_EMAIL,
    consentAt: new Date(),
    manageTokenHash: `${reference}-hash`.padEnd(64, "0"),
  };
}

// Cleanup matches only this test's email, never a reference prefix.
async function cleanup() {
  await db.delete(schema.bookings).where(eq(schema.bookings.email, TEST_EMAIL));
}

before(cleanup);
after(cleanup);

function isExclusion(err: unknown): boolean {
  let e: unknown = err;
  for (let i = 0; i < 4 && e; i++) {
    if ((e as { code?: string }).code === "23P01") return true;
    e = (e as { cause?: unknown }).cause;
  }
  return false;
}

test("two simultaneous inserts for the same time: exactly one succeeds", async () => {
  const attempts = await Promise.allSettled(
    Array.from({ length: 6 }, (_, i) => db.insert(schema.bookings).values(row(`CT-${i}`, 9 * 60)))
  );
  const ok = attempts.filter((a) => a.status === "fulfilled").length;
  const rejected = attempts.filter((a) => a.status === "rejected") as PromiseRejectedResult[];
  assert.equal(ok, 1, "only one booking may hold the slot");
  assert.equal(rejected.length, 5);
  assert.ok(rejected.every((r) => isExclusion(r.reason)), "the others fail with exclusion violation 23P01");
});

test("a booking inside another booking's range is rejected", async () => {
  // The 09:00 booking from the previous test holds 09:00 to 09:40 (with buffer).
  await assert.rejects(db.insert(schema.bookings).values(row("CT-OVERLAP", 9 * 60 + 15)), (err) => isExclusion(err));
});

test("the next slot after the buffer is accepted", async () => {
  // 09:40 is when the buffer ends, so a session may start exactly then.
  await db.insert(schema.bookings).values(row("CT-AFTER", 9 * 60 + 40));
  const [found] = await db.select().from(schema.bookings).where(eq(schema.bookings.reference, "CT-AFTER"));
  assert.ok(found);
});

test("cancelled bookings do not hold a slot", async () => {
  await db.insert(schema.bookings).values(row("CT-CANCEL", 14 * 60, "cancelled"));
  await db.insert(schema.bookings).values(row("CT-LIVE", 14 * 60));
  const [live] = await db.select().from(schema.bookings).where(eq(schema.bookings.reference, "CT-LIVE"));
  assert.ok(live);
});
