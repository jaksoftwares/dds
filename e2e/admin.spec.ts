import { test, expect } from "@playwright/test";
import { execSync } from "node:child_process";
import { clearRateLimits } from "./db";

const hasDb = Boolean(process.env.DATABASE_URL);
const email = `e2e.staff.${Date.now()}@example.com`;

test("the staff area redirects to sign-in when signed out", async ({ page }) => {
  await page.goto("/admin/leads");
  await expect(page).toHaveURL(/\/admin\/sign-in/);
});

test.describe("staff invitation", () => {
  test.skip(!hasDb, "DATABASE_URL not set");
  test.beforeEach(async () => {
    await clearRateLimits();
  });

  test("invite, set password, sign in, and the link cannot be reused", async ({ page, baseURL }) => {
    const out = execSync(`npx tsx scripts/staff-invite.ts ${email} "E2E Staff"`, {
      env: { ...process.env, NEXT_PUBLIC_SITE_URL: baseURL },
      encoding: "utf8",
    });
    const link = out.match(/(https?:\/\/\S+\/admin\/set-password\/\S+)/)?.[1];
    expect(link).toBeTruthy();

    await page.goto(link!);
    await expect(page.getByText(`Choose a password for ${email}`)).toBeVisible();
    const password = "correct horse battery staple";
    await page.fill("#password", password);
    await page.fill("#confirm", password);
    await page.getByRole("button", { name: "Set password and sign in" }).click();
    await page.waitForURL(/\/admin(\/)?$/);

    // The same link no longer works.
    await page.goto(link!);
    await expect(page.getByText("This link is not valid")).toBeVisible();

    // Sign in with the new password on a fresh session.
    await page.context().clearCookies();
    await page.goto("/admin/sign-in");
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin(\/)?$/);
    await expect(page.getByRole("link", { name: "Leads" })).toBeVisible();
  });

  test("a wrong password shows one generic message", async ({ page }) => {
    await page.goto("/admin/sign-in");
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', "definitely wrong password");
    await page.click('button[type="submit"]');
    await expect(page.locator("form p[role=alert]")).toHaveText("Email or password is incorrect.");
  });
});
