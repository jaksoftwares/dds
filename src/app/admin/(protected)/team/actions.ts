"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireStaff } from "@/lib/auth/session";
import { nextSortOrder } from "@/lib/team";
import { removePhoto, savePhoto } from "./photo";

const fieldsSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(120),
  role: z.string().trim().min(1, "Enter a role.").max(120),
  bio: z.string().trim().max(600, "Keep the bio under 600 characters."),
});

function readFields(formData: FormData) {
  return fieldsSchema.safeParse({
    name: formData.get("name"),
    role: formData.get("role"),
    bio: formData.get("bio") ?? "",
  });
}

function failTo(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function uploadedPhoto(formData: FormData): File | null {
  const file = formData.get("photo");
  return file instanceof File && file.size > 0 ? file : null;
}

export async function createTeamMember(formData: FormData): Promise<void> {
  await requireStaff();
  const parsed = readFields(formData);
  if (!parsed.success) failTo("/admin/team", parsed.error.issues[0].message);

  let photoPath: string | null = null;
  const file = uploadedPhoto(formData);
  if (file) {
    const saved = await savePhoto(file);
    if (!saved.ok) failTo("/admin/team", saved.message);
    photoPath = saved.path;
  }

  await db.insert(schema.teamMembers).values({
    ...parsed.data,
    photoPath,
    sortOrder: await nextSortOrder(),
    published: formData.get("published") === "on",
  });
  revalidatePath("/admin/team");
  revalidatePath("/about");
  redirect("/admin/team?saved=1");
}

export async function updateTeamMember(formData: FormData): Promise<void> {
  await requireStaff();
  const id = String(formData.get("id") ?? "");
  const target = `/admin/team/${id}`;
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/admin/team");

  const parsed = readFields(formData);
  if (!parsed.success) failTo(target, parsed.error.issues[0].message);

  const [current] = await db.select().from(schema.teamMembers).where(eq(schema.teamMembers.id, id)).limit(1);
  if (!current) redirect("/admin/team");

  let photoPath = current.photoPath;
  const file = uploadedPhoto(formData);
  if (file) {
    const saved = await savePhoto(file);
    if (!saved.ok) failTo(target, saved.message);
    photoPath = saved.path;
  }

  await db
    .update(schema.teamMembers)
    .set({
      ...parsed.data,
      photoPath,
      published: formData.get("published") === "on",
      updatedAt: new Date(),
    })
    .where(eq(schema.teamMembers.id, id));

  if (file && current.photoPath !== photoPath) await removePhoto(current.photoPath);
  revalidatePath("/admin/team");
  revalidatePath("/about");
  redirect(`${target}?saved=1`);
}

export async function setTeamMemberPublished(formData: FormData): Promise<void> {
  await requireStaff();
  const id = String(formData.get("id") ?? "");
  const published = formData.get("published") === "true";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await db
    .update(schema.teamMembers)
    .set({ published, updatedAt: new Date() })
    .where(eq(schema.teamMembers.id, id));
  revalidatePath("/admin/team");
  revalidatePath("/about");
}

/** Moves a member one place up or down by swapping sort orders with the neighbour. */
export async function moveTeamMember(formData: FormData): Promise<void> {
  await requireStaff();
  const id = String(formData.get("id") ?? "");
  const direction = formData.get("direction") === "up" ? -1 : 1;
  const all = await db
    .select()
    .from(schema.teamMembers)
    .orderBy(schema.teamMembers.sortOrder, schema.teamMembers.name);
  const index = all.findIndex((m) => m.id === id);
  const neighbour = all[index + direction];
  if (index < 0 || !neighbour) return;

  const now = new Date();
  await db.transaction(async (tx) => {
    await tx.update(schema.teamMembers).set({ sortOrder: neighbour.sortOrder, updatedAt: now }).where(eq(schema.teamMembers.id, all[index].id));
    await tx.update(schema.teamMembers).set({ sortOrder: all[index].sortOrder, updatedAt: now }).where(eq(schema.teamMembers.id, neighbour.id));
  });
  revalidatePath("/admin/team");
  revalidatePath("/about");
}
