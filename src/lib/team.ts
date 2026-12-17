import { asc, eq, max } from "drizzle-orm";
import { db, schema } from "@/db";

export type TeamMember = typeof schema.teamMembers.$inferSelect;

/** Members shown on the public About page, in the saved order. */
export async function getPublishedTeam(): Promise<TeamMember[]> {
  return db
    .select()
    .from(schema.teamMembers)
    .where(eq(schema.teamMembers.published, true))
    .orderBy(asc(schema.teamMembers.sortOrder), asc(schema.teamMembers.name));
}

export async function getAllTeam(): Promise<TeamMember[]> {
  return db
    .select()
    .from(schema.teamMembers)
    .orderBy(asc(schema.teamMembers.sortOrder), asc(schema.teamMembers.name));
}

export async function nextSortOrder(): Promise<number> {
  const [row] = await db.select({ top: max(schema.teamMembers.sortOrder) }).from(schema.teamMembers);
  return (row?.top ?? 0) + 1;
}
