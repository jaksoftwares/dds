"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getDummyHash, verifyPassword } from "@/lib/auth/password";
import { createStaffSession, destroyStaffSession } from "@/lib/auth/session";
import { clientIpHash, consumeRateLimit } from "@/lib/rate-limit";

export type SignInState = { error?: string; email?: string };

const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
});

export async function signIn(
  _prev: SignInState,
  formData: FormData
): Promise<SignInState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Enter a valid email and password.", email: String(formData.get("email") ?? "") };
  }

  // 10 attempts per 15 minutes per client address.
  const ipKey = `signin:${await clientIpHash()}`;
  if (!(await consumeRateLimit(ipKey, 10, 15 * 60))) {
    return { error: "Too many attempts. Try again in 15 minutes.", email: String(formData.get("email") ?? "") };
  }

  const { email, password } = parsed.data;
  const [user] = await db
    .select()
    .from(schema.staffUsers)
    .where(eq(schema.staffUsers.email, email))
    .limit(1);

  // Always run one password verification, so timing does not reveal accounts.
  const hashToCheck = user?.passwordHash ?? (await getDummyHash());
  const valid = await verifyPassword(hashToCheck, password);

  if (!user || !valid || user.disabledAt) {
    return { error: "Email or password is incorrect.", email };
  }

  await db
    .update(schema.staffUsers)
    .set({ lastLoginAt: new Date() })
    .where(eq(schema.staffUsers.id, user.id));

  await createStaffSession(user.id);
  redirect("/admin");
}

export async function signOut(): Promise<void> {
  await destroyStaffSession();
  redirect("/admin/sign-in");
}
