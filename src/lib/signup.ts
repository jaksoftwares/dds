import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { clientIpHash, consumeRateLimit } from "@/lib/rate-limit";
import { attributionSchema, safeSourcePath } from "@/lib/attribution";

const signupSchema = z.object({
  type: z.enum(["newsletter", "product_notify"]),
  email: z.string().trim().email("Enter a valid email address").max(254),
  consent: z.boolean(),
  website: z.string().optional(),
  ...attributionSchema.shape,
});

export type SignupResult = { ok: boolean; status: number; message: string };

export async function handleSignup(body: unknown): Promise<SignupResult> {
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return { ok: false, status: 400, message: parsed.error.issues[0]?.message ?? "Check the email address." };
  }
  const v = parsed.data;

  if (v.website) {
    return { ok: true, status: 200, message: "Thank you. You are on the list." };
  }
  if (!v.consent) {
    return { ok: false, status: 400, message: "Please tick the box to confirm your consent." };
  }

  const ipHash = await clientIpHash();
  if (!(await consumeRateLimit(`signup:${ipHash}`, 10, 60 * 60))) {
    return { ok: false, status: 429, message: "Too many sign-ups from this connection. Please try again later." };
  }

  // One row per type and email. Repeat sign-ups are treated as success.
  const existing = await db
    .select({ id: schema.leads.id })
    .from(schema.leads)
    .where(
      and(
        eq(schema.leads.email, v.email),
        eq(schema.leads.type, v.type)
      )
    )
    .limit(1);

  if (existing.length === 0) {
    await db.insert(schema.leads).values({
      type: v.type,
      email: v.email,
      consentAt: new Date(),
      sourcePath: safeSourcePath(v.source_path) ?? (v.type === "product_notify" ? "/products" : "/"),
      utmSource: v.utm_source || null,
      utmMedium: v.utm_medium || null,
      utmCampaign: v.utm_campaign || null,
      ipHash,
    });
  }

  return {
    ok: true,
    status: 200,
    message:
      v.type === "product_notify"
        ? "Thank you. We will tell you when our products launch."
        : "Thank you. You are subscribed.",
  };
}
