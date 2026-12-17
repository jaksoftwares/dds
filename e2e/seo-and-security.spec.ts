import { test, expect } from "@playwright/test";

test("sitemap lists public pages and never admin or booking links", async ({ request }) => {
  const res = await request.get("/sitemap.xml");
  expect(res.status()).toBe(200);
  const xml = await res.text();
  expect(xml).toContain("/digital-systems");
  expect(xml).toContain("/work/connectmtaani");
  expect(xml).not.toContain("/admin");
  expect(xml).not.toContain("/booking/");
});

test("robots.txt blocks the staff area, booking links and API", async ({ request }) => {
  const txt = await (await request.get("/robots.txt")).text();
  expect(txt).toContain("Disallow: /admin");
  expect(txt).toContain("Disallow: /booking/");
  expect(txt).toContain("Disallow: /api/");
  expect(txt).toContain("sitemap.xml");
});

test("the staff area is marked noindex", async ({ request }) => {
  const html = await (await request.get("/admin/sign-in")).text();
  expect(html).toMatch(/name="robots" content="noindex/);
});

test("security headers are sent on public pages", async ({ request }) => {
  const res = await request.get("/contact");
  const h = res.headers();
  expect(h["content-security-policy"]).toContain("default-src 'self'");
  expect(h["content-security-policy"]).toContain("frame-ancestors 'self'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-frame-options"]).toBe("SAMEORIGIN");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
});

test("organization structured data is present and has no social links until supplied", async ({ page }) => {
  await page.goto("/");
  const json = await page.locator('script[type="application/ld+json"]').first().textContent();
  const data = JSON.parse(json ?? "{}");
  expect(data["@type"]).toBe("ProfessionalService");
  expect(data.name).toBe("Dovepeak Technologies");
  expect(data.sameAs).toBeUndefined();
});

test("legacy URLs redirect to the new pages", async ({ request }) => {
  const cases: [string, string][] = [
    ["/about-us", "/about"],
    ["/services", "/digital-systems"],
    ["/portfolio", "/work"],
    ["/contact-us", "/contact"],
    ["/pricing", "/contact"],
    ["/login", "/"],
  ];
  for (const [from, to] of cases) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBeGreaterThanOrEqual(300);
    expect(res.status(), from).toBeLessThan(400);
    expect(res.headers()["location"], from).toMatch(new RegExp(`${to.replace("/", "\\/")}$`));
  }
});
