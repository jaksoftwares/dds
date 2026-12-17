import { and, eq, gte, isNull, lte } from "drizzle-orm";
import { db, schema } from "@/db";
import { SITE } from "@/content/site";
import { escapeHtml } from "@/lib/html";
import { sendMail } from "@/lib/mail";
import { formatNairobiDate, formatNairobiTime } from "./time";

const HOUR = 60 * 60 * 1000;

/**
 * Sends the 24-hour and 1-hour reminders. Each reminder is claimed with an
 * UPDATE ... WHERE reminder_sent_at IS NULL, so a second run (or two runs at
 * once) cannot send it twice. Run every 10 minutes from cron or systemd.
 */
export async function sendDueReminders(now: Date = new Date()): Promise<{ day: number; hour: number }> {
  const claim = (column: "reminder24hSentAt" | "reminder1hSentAt", from: Date, to: Date) =>
    db
      .update(schema.bookings)
      .set({ [column]: now })
      .where(
        and(
          eq(schema.bookings.status, "confirmed"),
          isNull(schema.bookings[column]),
          gte(schema.bookings.startsAt, from),
          lte(schema.bookings.startsAt, to)
        )
      )
      .returning();

  // A booking inside the 23 to 24 hour window gets the day reminder. The window
  // is one hour wide, so a run every 10 minutes always catches it.
  const dayDue = await claim("reminder24hSentAt", new Date(now.getTime() + 23 * HOUR), new Date(now.getTime() + 24 * HOUR));
  const hourDue = await claim("reminder1hSentAt", now, new Date(now.getTime() + HOUR));

  for (const b of dayDue) {
    await sendReminder(b, "tomorrow");
  }
  for (const b of hourDue) {
    await sendReminder(b, "in one hour");
  }
  return { day: dayDue.length, hour: hourDue.length };
}

type Due = { reference: string; name: string; email: string; startsAt: Date };

async function sendReminder(b: Due, when: "tomorrow" | "in one hour") {
  const time = `${formatNairobiDate(b.startsAt)}, ${formatNairobiTime(b.startsAt)} Nairobi time`;
  const ok = await sendMail({
    to: b.email,
    subject: `Reminder: your consultation is ${when} | ${SITE.name}`,
    replyTo: SITE.email,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;color:#000027;line-height:1.5">
<p>Hello ${escapeHtml(b.name)},</p>
<p>A reminder that your free consultation is ${when}, on <strong>${escapeHtml(time)}</strong>. Reference ${escapeHtml(b.reference)}.</p>
<p>To change the time, reply to this email or call ${escapeHtml(SITE.phoneDisplay)}.</p></div>`,
    text: `Hello ${b.name}, your free consultation is ${when}, on ${time}. Reference ${b.reference}. To change it, reply to this email or call ${SITE.phoneDisplay}.`,
  });
  if (!ok) console.error(`[reminders] reminder not sent for booking ${b.reference}`);
}
