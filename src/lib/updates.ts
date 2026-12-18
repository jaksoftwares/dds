import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";

export const updateTypes = [
  { value: "article", label: "Articles" },
  { value: "news", label: "News" },
  { value: "event", label: "Events" },
] as const;

export type UpdateType = (typeof updateTypes)[number]["value"];
export type Update = typeof schema.updates.$inferSelect;

export function isUpdateType(value: string | undefined): value is UpdateType {
  return updateTypes.some((t) => t.value === value);
}

/** Singular label, for example "Event". */
export function updateTypeLabel(type: string): string {
  const found = updateTypes.find((t) => t.value === type);
  return found ? found.label.replace(/s$/, "") : type;
}

/** A web address made from the title: lower case words joined by hyphens. */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/, "");
}

/** Paragraphs are separated by a blank line. */
export function bodyParagraphs(body: string): string[] {
  return body
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Calendar date shown to visitors (Africa/Nairobi, no time-of-day shifts). */
export function formatUpdateDate(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00+03:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Nairobi",
  });
}

/** Published updates, newest first. Optionally one type only. */
export async function getPublishedUpdates(type?: UpdateType): Promise<Update[]> {
  const where = type
    ? and(eq(schema.updates.published, true), eq(schema.updates.type, type))
    : eq(schema.updates.published, true);
  return db.select().from(schema.updates).where(where).orderBy(desc(schema.updates.publishedOn), desc(schema.updates.createdAt));
}

export async function getPublishedUpdate(slug: string): Promise<Update | undefined> {
  const [row] = await db
    .select()
    .from(schema.updates)
    .where(and(eq(schema.updates.slug, slug), eq(schema.updates.published, true)))
    .limit(1);
  return row;
}

/** Everything, including drafts. For the back office only. */
export async function getAllUpdates(): Promise<Update[]> {
  return db.select().from(schema.updates).orderBy(desc(schema.updates.publishedOn), desc(schema.updates.createdAt));
}

export async function getUpdateById(id: string): Promise<Update | undefined> {
  const [row] = await db.select().from(schema.updates).where(eq(schema.updates.id, id)).limit(1);
  return row;
}
