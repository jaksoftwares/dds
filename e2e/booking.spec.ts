import { test, expect, type APIRequestContext } from "@playwright/test";
import { clearRateLimits } from "./db";

// Needs a migrated database and the production server running with DATABASE_URL.
const hasDb = Boolean(process.env.DATABASE_URL);

function nairobiToday(): string {
  return new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
}

async function firstOpenDate(request: APIRequestContext): Promise<string> {
  const start = Date.parse(nairobiToday());
  // The flow books one slot, races for the last one and then needs a fourth
  // free slot on the same day. Repeated runs fill early dates, so ask for six.
  for (let i = 2; i < 60; i++) {
    const d = new Date(start + i * 86400e3).toISOString().slice(0, 10);
    const json = await (await request.get(`/api/booking/slots?date=${d}`)).json();
    if (json.slots?.length >= 6) return d;
  }
  throw new Error("No open dates found");
}

test.describe("in-house booking", () => {
  test.skip(!hasDb, "DATABASE_URL not set");

  test.beforeEach(async () => {
    await clearRateLimits();
  });

  test("book, reject a double booking, move and cancel", async ({ page, request }) => {
    const date = await firstOpenDate(request);
    await page.goto("/contact#book", { waitUntil: "networkidle" });
    await page.fill("#booking-date", date);
    const slots = page.locator("fieldset button[aria-pressed]");
    await slots.first().waitFor();
    await slots.nth(0).click();
    await page.fill("#b-name", "Test Visitor");
    await page.fill("#b-email", "test.visitor@example.com");
    await page.locator('input[name="consent"]').first().check();
    await page.getByRole("button", { name: "Book my session" }).click();
    await page.waitForURL(/\/booking\/[A-Z0-9]{8}\?token=/);
    await expect(page.getByText("You're booked.")).toBeVisible();

    const url = new URL(page.url());
    const ref = url.pathname.split("/")[2];
    const token = url.searchParams.get("token") ?? "";

    const ics = await request.get(`/api/booking/${ref}/ics?token=${token}`);
    expect(ics.status()).toBe(200);
    expect(await ics.text()).toContain("BEGIN:VCALENDAR");

    // Two requests for one free slot: exactly one may succeed.
    const last = (await (await request.get(`/api/booking/slots?date=${date}`)).json()).slots.at(-1);
    const body = (n: number) => ({ startsAt: last.startsAt, name: `Race ${n}`, email: `race${n}@example.com`, consent: true, website: "" });
    const [a, b] = await Promise.all([
      request.post("/api/booking", { data: body(1) }),
      request.post("/api/booking", { data: body(2) }),
    ]);
    expect([a.status(), b.status()].sort()).toEqual([201, 409]);

    // Move to another time, then the old link stops working.
    await page.goto(`/booking/${ref}?token=${token}`, { waitUntil: "networkidle" });
    await page.fill("#booking-date", date);
    await slots.first().waitFor();
    await slots.nth(3).click();
    await page.getByRole("button", { name: "Move to this time" }).click();
    await page.waitForURL((u) => !u.href.includes(ref));
    await expect(page.getByText("You're booked.")).toBeVisible();
    const newRef = new URL(page.url()).pathname.split("/")[2];
    expect(newRef).not.toBe(ref);

    const newUrl = page.url();
    await page.goto(`/booking/${ref}?token=${token}`);
    await expect(page.getByText("no longer active")).toBeVisible();

    // Cancel the new booking.
    await page.goto(newUrl);
    await page.getByRole("button", { name: "Cancel this consultation" }).click();
    await page.getByRole("button", { name: "Yes, cancel it" }).click();
    await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
  });

  test("an advisory session is a 60 minute booking of its own type", async ({ request }) => {
    await clearRateLimits();
    const date = await firstOpenDate(request);
    const types = await (await request.get(`/api/booking/slots?date=${date}&type=advisory`)).json();
    const slot = types.slots[0];
    const res = await request.post("/api/booking", {
      data: { startsAt: slot.startsAt, type: "advisory", name: "Advisory Test", email: "advisory.test@example.com", consent: true, website: "" },
    });
    expect(res.status()).toBe(201);
    const { redirectTo } = await res.json();
    const page = await request.get(redirectTo);
    const html = await page.text();
    expect(html).toContain("Advisory session, 60 minutes");
  });
});
