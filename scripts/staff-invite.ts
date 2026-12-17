/**
 * Invite a staff member. They choose their own password with a one-time link
 * that expires after 24 hours.
 *
 *   npm run staff:invite -- you@dovepeaktechnologies.com "Full Name"
 *
 * The link is emailed with Postmark. It is also printed here, once, so it
 * can be passed on if the email does not arrive. Requires DATABASE_URL and
 * NEXT_PUBLIC_SITE_URL.
 */
import { eq } from "drizzle-orm";
import { db, schema } from "../src/db";
import { issueInvite } from "../src/lib/auth/invite";
import { siteUrl } from "../src/lib/booking/config";
import { sendMail } from "../src/lib/mail";
import { SITE } from "../src/content/site";

async function main() {
  const [emailArg, ...nameParts] = process.argv.slice(2);
  const name = nameParts.join(" ").trim();
  if (!emailArg || !name) {
    console.error('Usage: npm run staff:invite -- <email> "<full name>"');
    process.exit(1);
  }
  const email = emailArg.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("That email address does not look valid.");
    process.exit(1);
  }

  let [user] = await db.select().from(schema.staffUsers).where(eq(schema.staffUsers.email, email)).limit(1);
  if (user?.passwordHash) {
    console.error("This person already has a password. Ask them to use the sign-in page.");
    process.exit(1);
  }
  if (!user) {
    [user] = await db
      .insert(schema.staffUsers)
      .values({ email, name, passwordHash: null, role: "admin" })
      .returning();
  }

  const token = await issueInvite(user.id);
  const link = `${siteUrl()}/admin/set-password/${token}`;
  const sent = await sendMail({
    to: email,
    subject: `Set up your staff access | ${SITE.name}`,
    html: `<p>Hello ${name},</p><p>You have been given access to the ${SITE.name} staff area. Choose your password here. The link works once and expires in 24 hours:</p><p><a href="${link}">${link}</a></p>`,
    text: `Hello ${name}, choose your password for the ${SITE.name} staff area. The link works once and expires in 24 hours: ${link}`,
  });

  console.log(sent ? `Invitation emailed to ${email}.` : `Email not sent (Postmark is not configured or refused the message).`);
  console.log(`Set-password link (valid 24 hours, shown once): ${link}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
