/**
 * Idempotent starting data. Safe to run again: it only fills what is missing.
 *
 *   npm run db:seed
 *
 * - Booking settings and Monday to Friday 08:00-17:00, Saturday 09:00-17:00 hours
 *   (only when no weekly hours exist yet).
 * - The founder on the About page (only when the team is empty).
 */
import { count } from "drizzle-orm";
import { db, schema } from "../src/db";
import { getSettings } from "../src/lib/booking/service";

async function main() {
  await getSettings();

  const [{ rules }] = await db.select({ rules: count() }).from(schema.availabilityRules);
  if (rules === 0) {
    await db.insert(schema.availabilityRules).values([
      ...[1, 2, 3, 4, 5].map((weekday) => ({ weekday, startMinute: 8 * 60, endMinute: 17 * 60 })),
      { weekday: 6, startMinute: 9 * 60, endMinute: 17 * 60 },
    ]);
    console.log("Added default weekly hours.");
  }

  const [{ team }] = await db.select({ team: count() }).from(schema.teamMembers);
  if (team === 0) {
    await db.insert(schema.teamMembers).values({
      name: "Joseph Kirika",
      role: "Founder & CEO",
      bio: "Leads Dovepeak Technologies' vision, strategy and growth.",
      photoPath: "/about/Joseph-Kirika.jpg",
      sortOrder: 1,
      published: true,
    });
    console.log("Added the founder to the team.");
  }

  console.log("Seed complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
