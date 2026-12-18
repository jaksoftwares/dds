import { test, expect, type Page } from "@playwright/test";
import { execSync } from "node:child_process";
import { clearRateLimits } from "./db";

const hasDb = Boolean(process.env.DATABASE_URL);
const stamp = Date.now();
const email = `e2e.editor.${stamp}@example.com`;
const password = "correct horse battery staple";
const title = `E2E update ${stamp}`;
const today = new Date().toISOString().slice(0, 10);

async function signInAsNewStaff(page: Page, baseURL: string | undefined): Promise<void> {
  const out = execSync(`npx tsx scripts/staff-invite.ts ${email} "E2E Editor"`, {
    env: { ...process.env, NEXT_PUBLIC_SITE_URL: baseURL },
    encoding: "utf8",
  });
  const link = out.match(/(https?:\/\/\S+\/admin\/set-password\/\S+)/)?.[1];
  expect(link).toBeTruthy();
  await page.goto(link!);
  await page.fill("#password", password);
  await page.fill("#confirm", password);
  await page.getByRole("button", { name: "Set password and sign in" }).click();
  await page.waitForURL(/\/admin(\/)?$/);
}

test.describe("updates", () => {
  test.skip(!hasDb, "DATABASE_URL not set");
  test.beforeEach(async () => {
    await clearRateLimits();
  });

  test("create a draft, publish it, see it on the site, reject a duplicate address, unpublish", async ({ page, baseURL }) => {
    await signInAsNewStaff(page, baseURL);

    // Draft
    await page.goto("/admin/updates");
    // The cookie notice is fixed to the bottom of small screens and can cover the form.
    const decline = page.getByRole("button", { name: "Decline" });
    if (await decline.isVisible()) await decline.click();
    await page.getByLabel("Title").fill(title);
    await page.getByLabel("Type").selectOption("event");
    await page.getByLabel("Summary").fill("A short summary for the listing.");
    await page.getByLabel(/^Text/).fill("First paragraph of the update.\n\nSecond paragraph of the update.");
    await page.getByLabel("Date").fill(today);
    await page.getByRole("button", { name: "Save update" }).click();
    await expect(page.getByRole("status").getByText("Saved.")).toBeVisible();
    await expect(page.getByText("Draft: not visible on the website.")).toBeVisible();

    // Hidden from the public site while it is a draft
    await page.goto("/updates");
    await expect(page.getByRole("heading", { name: title })).toHaveCount(0);

    // Publish from the edit page
    await page.goto("/admin/updates");
    await page.getByRole("link", { name: title }).first().click();
    await page.waitForURL(/\/admin\/updates\/[0-9a-f-]{36}/);
    await page.getByRole("button", { name: "Publish" }).click();
    await expect(page.getByText(/^Published\./)).toBeVisible();
    await expect(page.getByText(/^Published\./)).toBeVisible();

    const slug = title.toLowerCase().replace(/\s+/g, "-");
    await page.goto("/updates?type=event");
    await expect(page.getByRole("heading", { name: title })).toBeVisible();

    await page.goto(`/updates/${slug}`);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.getByText("First paragraph of the update.")).toBeVisible();
    await expect(page.getByText("Second paragraph of the update.")).toBeVisible();

    // A second update with the same web address is refused
    await page.goto("/admin/updates");
    await page.getByLabel("Title").fill(title);
    await page.getByLabel("Summary").fill("Another summary.");
    await page.getByLabel("Date").fill(today);
    await page.getByRole("button", { name: "Save update" }).click();
    await expect(page.locator("main p[role=alert], form p[role=alert]")).toContainText("already uses that web address");

    // Unpublish: the public page disappears
    await page.goto("/admin/updates");
    await page.getByRole("link", { name: title }).first().click();
    await page.waitForURL(/\/admin\/updates\/[0-9a-f-]{36}/);
    await page.getByRole("button", { name: "Unpublish" }).click();
    await expect(page.getByText("Draft: not visible on the website.")).toBeVisible();
    await page.goto(`/updates/${slug}`);
    await expect(page.getByRole("heading", { level: 1, name: title })).toHaveCount(0);
  });
});
