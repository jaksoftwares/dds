/**
 * Create a staff account. There is no public sign-up.
 *
 *   npm run staff:create -- you@dovepeaktechnologies.com "Full Name"
 *
 * Prints a one-time password once. Store it in a password manager and sign
 * in at /admin/sign-in. Requires DATABASE_URL.
 */
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, schema } from "../src/db";
import { hashPassword } from "../src/lib/auth/password";

async function main() {
  const [emailArg, ...nameParts] = process.argv.slice(2);
  const name = nameParts.join(" ").trim();

  if (!emailArg || !name) {
    console.error('Usage: npm run staff:create -- <email> "<full name>"');
    process.exit(1);
  }
  const email = emailArg.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("That email address does not look valid.");
    process.exit(1);
  }

  const [existing] = await db
    .select({ id: schema.staffUsers.id })
    .from(schema.staffUsers)
    .where(eq(schema.staffUsers.email, email))
    .limit(1);
  if (existing) {
    console.error("A staff account with that email already exists.");
    process.exit(1);
  }

  // 18 random bytes, base64url: about 24 characters, shown once.
  const password = randomBytes(18).toString("base64url");
  await db.insert(schema.staffUsers).values({
    email,
    name,
    passwordHash: await hashPassword(password),
    role: "admin",
  });

  console.log(`Created staff account for ${email}.`);
  console.log(`One-time password (shown once): ${password}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
