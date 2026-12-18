"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireStaff } from "@/lib/auth/session";
import { isUpdateType, slugify } from "@/lib/updates";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const fieldsSchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(160, "Keep the title under 160 characters."),
  summary: z.string().trim().min(1, "Enter a short summary.").max(400, "Keep the summary under 400 characters."),
  body: z.string().trim().max(20000, "The text is too long."),
  publishedOn: z.string().regex(DATE_PATTERN, "Choose a date.").refine((d) => !Number.isNaN(Date.parse(`${d}T12:00:00Z`)), "Choose a valid date."),
  type: z.string().refine(isUpdateType, "Choose a type."),
  slug: z
    .string()
    .trim()
    .max(120)
    .refine((s) => s === "" || SLUG_PATTERN.test(s), "The web address can only use lower case letters, numbers and hyphens."),
});

function readFields(formData: FormData) {
  const title = String(formData.get("title") ?? "");
  const requestedSlug = String(formData.get("slug") ?? "").trim();
  const parsed = fieldsSchema.safeParse({
    title,
    summary: formData.get("summary") ?? "",
    body: formData.get("body") ?? "",
    publishedOn: formData.get("publishedOn") ?? "",
    type: formData.get("type") ?? "",
    slug: requestedSlug,
  });
  if (!parsed.success) return parsed;
  return {
    success: true as const,
    data: {
      ...parsed.data,
      slug: parsed.data.slug || slugify(parsed.data.title),
      published: formData.get("published") === "on",
    },
  };
}

function failTo(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

// The query library wraps the driver error, so look down the cause chain.
function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && typeof current === "object" && current !== null; depth++) {
    if ((current as { code?: string }).code === "23505") return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

function refreshPublic(): void {
  revalidatePath("/", "layout");
}

export async function createUpdate(formData: FormData): Promise<void> {
  await requireStaff();
  const parsed = readFields(formData);
  if (!parsed.success) failTo("/admin/updates", parsed.error.issues[0].message);
  if (!SLUG_PATTERN.test(parsed.data.slug)) failTo("/admin/updates", "The title could not make a web address. Enter one below.");

  let id: string;
  try {
    const [row] = await db.insert(schema.updates).values(parsed.data).returning({ id: schema.updates.id });
    id = row.id;
  } catch (error) {
    if (isUniqueViolation(error)) failTo("/admin/updates", "Another update already uses that web address. Change it and try again.");
    throw error;
  }
  refreshPublic();
  redirect(`/admin/updates/${id}?saved=1`);
}

export async function updateUpdate(formData: FormData): Promise<void> {
  await requireStaff();
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/admin/updates");
  const target = `/admin/updates/${id}`;

  const parsed = readFields(formData);
  if (!parsed.success) failTo(target, parsed.error.issues[0].message);
  if (!SLUG_PATTERN.test(parsed.data.slug)) failTo(target, "The web address is missing. Enter one.");

  try {
    await db
      .update(schema.updates)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(schema.updates.id, id));
  } catch (error) {
    if (isUniqueViolation(error)) failTo(target, "Another update already uses that web address. Change it and try again.");
    throw error;
  }
  refreshPublic();
  redirect(`${target}?saved=1`);
}

export async function setUpdatePublished(formData: FormData): Promise<void> {
  await requireStaff();
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await db
    .update(schema.updates)
    .set({ published: formData.get("published") === "true", updatedAt: new Date() })
    .where(eq(schema.updates.id, id));
  refreshPublic();
}
