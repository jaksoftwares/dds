"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireStaff } from "@/lib/auth/session";
import { LEAD_STATUSES } from "@/lib/admin-labels";

// Every admin action checks the session itself, not only the layout.

const statusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(LEAD_STATUSES),
});

export async function updateLeadStatus(formData: FormData): Promise<void> {
  await requireStaff();
  const parsed = statusSchema.safeParse({ id: formData.get("id"), status: formData.get("status") });
  if (!parsed.success) return;

  await db
    .update(schema.leads)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(eq(schema.leads.id, parsed.data.id));
  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${parsed.data.id}`);
}

const noteSchema = z.object({
  id: z.string().uuid(),
  body: z.string().trim().min(1, "Write a note first.").max(2000),
});

export async function addLeadNote(formData: FormData): Promise<void> {
  const session = await requireStaff();
  const parsed = noteSchema.safeParse({ id: formData.get("id"), body: formData.get("body") });
  if (!parsed.success) return;

  await db.insert(schema.leadNotes).values({
    leadId: parsed.data.id,
    authorId: session.user.id,
    body: parsed.data.body,
  });
  await db
    .update(schema.leads)
    .set({ updatedAt: new Date() })
    .where(eq(schema.leads.id, parsed.data.id));
  revalidatePath(`/admin/leads/${parsed.data.id}`);
}
