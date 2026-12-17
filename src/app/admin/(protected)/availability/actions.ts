"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireStaff } from "@/lib/auth/session";
import { isDateString, nairobiInstant } from "@/lib/booking/time";

// Times in the forms are Nairobi wall-clock times ("HH:MM", or "YYYY-MM-DDTHH:MM").

function minutesOf(value: string): number | null {
  const m = /^(\d{2}):(\d{2})$/.exec(value);
  if (!m) return null;
  const minutes = Number(m[1]) * 60 + Number(m[2]);
  return minutes >= 0 && minutes <= 24 * 60 ? minutes : null;
}

function instantOf(value: string): Date | null {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!m || !isDateString(m[1])) return null;
  return nairobiInstant(m[1], Number(m[2]) * 60 + Number(m[3]));
}

const settingsSchema = z.object({
  slotMinutes: z.coerce.number().int().min(15).max(120),
  bufferMinutes: z.coerce.number().int().min(0).max(60),
  minNoticeHours: z.coerce.number().int().min(0).max(168),
  maxDaysAhead: z.coerce.number().int().min(1).max(365),
  cancelCutoffHours: z.coerce.number().int().min(0).max(168),
});

export async function saveBookingSettings(formData: FormData): Promise<void> {
  await requireStaff();
  const parsed = settingsSchema.safeParse({
    slotMinutes: formData.get("slotMinutes"),
    bufferMinutes: formData.get("bufferMinutes"),
    minNoticeHours: formData.get("minNoticeHours"),
    maxDaysAhead: formData.get("maxDaysAhead"),
    cancelCutoffHours: formData.get("cancelCutoffHours"),
  });
  if (!parsed.success) return;

  await db
    .insert(schema.bookingSettings)
    .values({ id: 1, ...parsed.data, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: schema.bookingSettings.id,
      set: { ...parsed.data, updatedAt: new Date() },
    });
  revalidatePath("/admin/availability");
}

export async function addAvailabilityRule(formData: FormData): Promise<void> {
  await requireStaff();
  const weekday = Number(formData.get("weekday"));
  const start = minutesOf(String(formData.get("start") ?? ""));
  const end = minutesOf(String(formData.get("end") ?? ""));
  if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) return;
  if (start === null || end === null || end <= start) return;

  await db.insert(schema.availabilityRules).values({ weekday, startMinute: start, endMinute: end });
  revalidatePath("/admin/availability");
}

export async function deleteAvailabilityRule(formData: FormData): Promise<void> {
  await requireStaff();
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await db.delete(schema.availabilityRules).where(eq(schema.availabilityRules.id, id));
  revalidatePath("/admin/availability");
}

export async function addAvailabilityBlock(formData: FormData): Promise<void> {
  await requireStaff();
  const startsAt = instantOf(String(formData.get("startsAt") ?? ""));
  const endsAt = instantOf(String(formData.get("endsAt") ?? ""));
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 160);
  if (!startsAt || !endsAt || endsAt <= startsAt) return;

  await db.insert(schema.availabilityBlocks).values({ startsAt, endsAt, reason });
  revalidatePath("/admin/availability");
}

export async function deleteAvailabilityBlock(formData: FormData): Promise<void> {
  await requireStaff();
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await db.delete(schema.availabilityBlocks).where(eq(schema.availabilityBlocks.id, id));
  revalidatePath("/admin/availability");
}
