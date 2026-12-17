import { z } from "zod";
import * as postmark from "postmark";
import { db, schema } from "@/db";
import { SITE } from "@/content/site";
import { clientIpHash, consumeRateLimit } from "@/lib/rate-limit";
import { attributionSchema, safeSourcePath } from "@/lib/attribution";

// Accepts the field names used by the current forms and the new ones.
const enquirySchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(120).optional(),
    from_name: z.string().trim().min(1).max(120).optional(),
    email: z.string().trim().email("Enter a valid email address").max(254).optional(),
    from_email: z.string().trim().email("Enter a valid email address").max(254).optional(),
    phone: z.string().trim().max(32).optional(),
    organization: z.string().trim().max(160).optional(),
    sector: z.string().trim().max(80).optional(),
    need: z.string().trim().max(40).optional(),
    reason: z.string().trim().max(40).optional(),
    budget_band: z.string().trim().max(40).optional(),
    budget: z.string().trim().max(40).optional(),
    message: z.string().trim().min(1, "Message is required").max(4000),
    consent: z.boolean().optional(),
    // Honeypot: real visitors leave this empty.
    website: z.string().optional(),
    ...attributionSchema.shape,
  })
  .transform((v) => ({
    name: v.name ?? v.from_name ?? null,
    email: v.email ?? v.from_email ?? "",
    phone: v.phone || null,
    organization: v.organization || null,
    sector: v.sector || null,
    need: v.need ?? v.reason ?? null,
    budgetBand: v.budget_band ?? v.budget ?? null,
    message: v.message,
    consent: v.consent === true,
    honeypot: v.website ?? "",
    sourcePath: safeSourcePath(v.source_path),
    utmSource: v.utm_source || null,
    utmMedium: v.utm_medium || null,
    utmCampaign: v.utm_campaign || null,
  }))
  .refine((v) => v.email.length > 0, { message: "Enter a valid email address", path: ["email"] });

export type EnquiryResult =
  | { ok: true; message: string }
  | { ok: false; status: number; message: string };

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function handleEnquiry(body: unknown, sourcePath = "/contact"): Promise<EnquiryResult> {
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message ?? "Please check the form and try again.";
    return { ok: false, status: 400, message: first };
  }
  const v = parsed.data;

  // Bots fill the hidden field. Pretend success so they learn nothing.
  if (v.honeypot) {
    return { ok: true, message: "Thank you. We will be in touch." };
  }

  if (!v.consent) {
    return { ok: false, status: 400, message: "Please confirm that we may contact you about your enquiry." };
  }

  const ipHash = await clientIpHash();
  if (!(await consumeRateLimit(`enquiry:${ipHash}`, 5, 10 * 60))) {
    return {
      ok: false,
      status: 429,
      message: "You have sent several messages recently. Please wait a few minutes, or call us.",
    };
  }

  await db.insert(schema.leads).values({
    type: "enquiry",
    name: v.name,
    email: v.email,
    phone: v.phone,
    organization: v.organization,
    sector: v.sector,
    need: v.need,
    budgetBand: v.budgetBand,
    message: v.message,
    consentAt: v.consent ? new Date() : null,
    sourcePath: v.sourcePath ?? sourcePath,
    utmSource: v.utmSource,
    utmMedium: v.utmMedium,
    utmCampaign: v.utmCampaign,
    ipHash,
  });

  if (process.env.POSTMARK_API_TOKEN) {
    try {
      const client = new postmark.ServerClient(process.env.POSTMARK_API_TOKEN);
      const safe = {
        name: escapeHtml(v.name ?? "Not given"),
        email: escapeHtml(v.email),
        phone: escapeHtml(v.phone ?? "Not given"),
        org: escapeHtml(v.organization ?? "Not given"),
        need: escapeHtml(v.need ?? "Not given"),
        message: escapeHtml(v.message),
      };

      await client.sendEmail({
        From: SITE.emailFrom,
        To: SITE.email,
        ReplyTo: v.email,
        Subject: `New enquiry from ${safe.name}`,
        HtmlBody: `<p><strong>Name:</strong> ${safe.name}</p>
<p><strong>Email:</strong> ${safe.email}</p>
<p><strong>Phone:</strong> ${safe.phone}</p>
<p><strong>Organization:</strong> ${safe.org}</p>
<p><strong>Need:</strong> ${safe.need}</p>
<p><strong>Message:</strong><br/>${safe.message.replace(/\n/g, "<br/>")}</p>`,
        TextBody: `Name: ${v.name ?? "Not given"}\nEmail: ${v.email}\nPhone: ${v.phone ?? "Not given"}\nOrganization: ${v.organization ?? "Not given"}\nNeed: ${v.need ?? "Not given"}\n\n${v.message}`,
      });

      await client.sendEmail({
        From: SITE.emailFrom,
        To: v.email,
        Subject: `We have received your message | ${SITE.name}`,
        HtmlBody: `<p>Thank you for contacting ${escapeHtml(SITE.name)}.</p>
<p>We reply within 2 working hours. If your message is urgent, call ${escapeHtml(SITE.phoneDisplay)} or WhatsApp us.</p>
<p>${escapeHtml(SITE.name)}<br/>${escapeHtml(SITE.addressLine)}</p>`,
        TextBody: `Thank you for contacting ${SITE.name}. We reply within 2 working hours.`,
      });
    } catch (err) {
      // The lead is already saved. A mail failure must not lose the enquiry.
      console.error("Enquiry email failed:", err);
    }
  }

  return {
    ok: true,
    message: "Thank you. Your message is in. We reply within 2 working hours.",
  };
}
