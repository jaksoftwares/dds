import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PAGES = [
  "/",
  "/digital-systems",
  "/advisory",
  "/venture-partnership",
  "/products",
  "/sectors",
  "/work",
  "/updates",
  "/work/connectmtaani",
  "/approach",
  "/about",
  "/contact",
  "/privacy",
];

for (const path of PAGES) {
  test(`${path}: renders, has SEO basics, no console errors, passes WCAG AA automated checks`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") problems.push(`console: ${m.text()}`);
    });

    // Scan the settled page. Reveal animations fade blocks in on scroll, and axe
    // would otherwise measure a half-faded colour. Visitors still see the motion.
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);

    await expect(page).toHaveTitle(/.+/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{40,}/);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);

    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const blocking = axe.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    expect(blocking.map((v) => `${v.id}: ${v.help}`)).toEqual([]);

    expect(problems.filter((p) => !p.includes("favicon"))).toEqual([]);
  });
}

test("the skip link moves focus to the main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator("a", { hasText: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("unknown pages return 404 with the site chrome", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.locator("header").first()).toBeVisible();
});
