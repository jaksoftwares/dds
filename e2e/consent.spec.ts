import { test, expect } from "@playwright/test";

test("the cookie notice appears once and declining keeps it away", async ({ page }) => {
  await page.goto("/");
  const notice = page.getByRole("region", { name: "Cookie choice" });
  await expect(notice).toBeVisible();
  await page.getByRole("button", { name: "Decline" }).click();
  await expect(notice).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("region", { name: "Cookie choice" })).toHaveCount(0);
});

test("no analytics script loads before or after declining", async ({ page }) => {
  const requested: string[] = [];
  page.on("request", (r) => {
    if (/googletagmanager|google-analytics|facebook/.test(r.url())) requested.push(r.url());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Decline" }).click();
  await page.goto("/contact");
  expect(requested).toEqual([]);
});
