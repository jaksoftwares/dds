import { SITE } from "@/content/site";
import { escapeHtml } from "@/lib/html";
import { sendMail } from "@/lib/mail";
import { buildIcs } from "./ics";
import { formatNairobiDate, formatNairobiTime } from "./time";

type Common = { reference: string; name: string; email: string; startsAt: Date };

function when(d: Date): string {
  return `${formatNairobiDate(d)}, ${formatNairobiTime(d)} Nairobi time`;
}

function shell(title: string, body: string): string {
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#000027;line-height:1.5">
<h2 style="color:#000027">${escapeHtml(title)}</h2>${body}
<p style="color:#4A4A68;font-size:13px">${escapeHtml(SITE.name)} · ${escapeHtml(SITE.addressLine)} · ${escapeHtml(SITE.phoneDisplay)}</p></div>`;
}

function icsAttachment(input: { reference: string; startsAt: Date; endsAt: Date }) {
  return {
    name: "consultation.ics",
    contentType: "text/calendar",
    content: Buffer.from(
      buildIcs({
        reference: input.reference,
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        summary: "Free consultation with Dovepeak Technologies",
        description: `Reference ${input.reference}. We will confirm the call details by email or WhatsApp.`,
      }),
      "utf8"
    ),
  };
}

export async function sendBookingEmails(
  input: Common & {
    endsAt: Date;
    manageUrl: string;
    need: string;
    phone: string;
    organization: string;
    message: string;
  }
): Promise<void> {
  const whenText = when(input.startsAt);
  await sendMail({
    to: input.email,
    subject: `Your consultation is booked for ${formatNairobiDate(input.startsAt)} | ${SITE.name}`,
    html: shell(
      "Your consultation is booked",
      `<p>Hello ${escapeHtml(input.name)},</p>
<p>Your free 30-minute consultation is booked for <strong>${escapeHtml(whenText)}</strong>.</p>
<p>Reference: <strong>${escapeHtml(input.reference)}</strong></p>
<p>Open the calendar file attached to add it to your calendar. To reschedule or cancel, use this link: <a href="${escapeHtml(input.manageUrl)}">${escapeHtml(input.manageUrl)}</a></p>
<p>Changes close 12 hours before the session. Call ${escapeHtml(SITE.phoneDisplay)} if you need help.</p>`
    ),
    text: `Your free 30-minute consultation is booked for ${whenText}.\nReference: ${input.reference}\nReschedule or cancel: ${input.manageUrl}\nChanges close 12 hours before the session.`,
    attachments: [icsAttachment(input)],
  });

  await sendMail({
    to: SITE.email,
    subject: `New consultation booking: ${input.name}, ${formatNairobiDate(input.startsAt)}`,
    replyTo: input.email,
    html: shell(
      "New consultation booking",
      `<p><strong>When:</strong> ${escapeHtml(whenText)}</p>
<p><strong>Reference:</strong> ${escapeHtml(input.reference)}</p>
<p><strong>Name:</strong> ${escapeHtml(input.name)}</p>
<p><strong>Email:</strong> ${escapeHtml(input.email)}</p>
<p><strong>Phone:</strong> ${escapeHtml(input.phone || "Not given")}</p>
<p><strong>Organization:</strong> ${escapeHtml(input.organization || "Not given")}</p>
<p><strong>Need:</strong> ${escapeHtml(input.need || "Not given")}</p>
<p><strong>Message:</strong><br/>${escapeHtml(input.message || "None").replace(/\n/g, "<br/>")}</p>`
    ),
    text: `New consultation booking\nWhen: ${whenText}\nReference: ${input.reference}\nName: ${input.name}\nEmail: ${input.email}\nPhone: ${input.phone || "Not given"}\nNeed: ${input.need || "Not given"}`,
  });
}

export async function sendRescheduleEmails(
  input: Common & { endsAt: Date; manageUrl: string; previousStartsAt: Date }
): Promise<void> {
  const whenText = when(input.startsAt);
  await sendMail({
    to: input.email,
    subject: `Your consultation has moved to ${formatNairobiDate(input.startsAt)} | ${SITE.name}`,
    html: shell(
      "Your consultation has moved",
      `<p>Hello ${escapeHtml(input.name)},</p>
<p>Your consultation is now on <strong>${escapeHtml(whenText)}</strong>. The earlier time, ${escapeHtml(when(input.previousStartsAt))}, is cancelled.</p>
<p>New reference: <strong>${escapeHtml(input.reference)}</strong>. Manage it here: <a href="${escapeHtml(input.manageUrl)}">${escapeHtml(input.manageUrl)}</a></p>`
    ),
    text: `Your consultation is now on ${whenText}. New reference: ${input.reference}. Manage it: ${input.manageUrl}`,
    attachments: [icsAttachment(input)],
  });
  await sendMail({
    to: SITE.email,
    subject: `Consultation moved: ${input.name}, now ${formatNairobiDate(input.startsAt)}`,
    replyTo: input.email,
    html: shell("Consultation moved", `<p>${escapeHtml(input.name)} moved from ${escapeHtml(when(input.previousStartsAt))} to ${escapeHtml(whenText)}.</p><p>Reference: ${escapeHtml(input.reference)}</p>`),
    text: `${input.name} moved from ${when(input.previousStartsAt)} to ${whenText}. Reference: ${input.reference}`,
  });
}

export async function sendCancellationEmails(input: Common): Promise<void> {
  const whenText = when(input.startsAt);
  await sendMail({
    to: input.email,
    subject: `Your consultation has been cancelled | ${SITE.name}`,
    html: shell(
      "Your consultation is cancelled",
      `<p>Hello ${escapeHtml(input.name)}, your consultation for ${escapeHtml(whenText)} (reference ${escapeHtml(input.reference)}) has been cancelled.</p>
<p>To book again, visit our contact page or call ${escapeHtml(SITE.phoneDisplay)}.</p>`
    ),
    text: `Your consultation for ${whenText} (reference ${input.reference}) has been cancelled.`,
  });
  await sendMail({
    to: SITE.email,
    subject: `Consultation cancelled: ${input.name}, ${formatNairobiDate(input.startsAt)}`,
    replyTo: input.email,
    html: shell("Consultation cancelled", `<p>${escapeHtml(input.name)} cancelled the consultation for ${escapeHtml(whenText)}.</p><p>Reference: ${escapeHtml(input.reference)}</p>`),
    text: `${input.name} cancelled the consultation for ${whenText}. Reference: ${input.reference}`,
  });
}
