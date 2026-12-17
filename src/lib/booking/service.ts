import { createHash, randomBytes, randomInt } from "node:crypto";
import { and, asc, eq, gt, lt } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { NEED_OPTIONS } from "@/content/needs";
import { clientIpHash, consumeRateLimit } from "@/lib/rate-limit";
import { attributionSchema, safeSourcePath } from "@/lib/attribution";
import { BOOKING_DEFAULTS, HOLD_MESSAGE, siteUrl } from "./config";
import { generateSlots, type Slot } from "./slots";
import { addDays, nairobiDate, nairobiDayBounds, weekdayOf } from "./time";
import { buildIcs } from "./ics";
import { sendBookingEmails, sendCancellationEmails, sendRescheduleEmails } from "./notify";

export const DEFAULT_TYPE = "consultation";

export type Settings = typeof schema.bookingSettings.$inferSelect;
export type BookingRow = typeof schema.bookings.$inferSelect;

export type ServiceResult<T extends object = object> =
  | ({ ok: true; status: number } & T)
  | { ok: false; status: number; message: string };

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

const REF_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // no 0, O, 1, I
function makeReference(): string {
  let ref = "";
  for (let i = 0; i < 8; i++) ref += REF_ALPHABET[randomInt(REF_ALPHABET.length)];
  return ref;
}

function makeToken(): string {
  return randomBytes(24).toString("base64url");
}

function isExclusionViolation(err: unknown): boolean {
  let current: unknown = err;
  for (let depth = 0; depth < 4 && current; depth++) {
    if ((current as { code?: string }).code === "23P01") return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

/** Settings row, created with defaults on first use. */
export async function getSettings(): Promise<Settings> {
  const [existing] = await db.select().from(schema.bookingSettings).where(eq(schema.bookingSettings.id, 1)).limit(1);
  if (existing) return existing;
  await db
    .insert(schema.bookingSettings)
    .values({ id: 1, ...BOOKING_DEFAULTS })
    .onConflictDoNothing();
  const [created] = await db.select().from(schema.bookingSettings).where(eq(schema.bookingSettings.id, 1)).limit(1);
  return created;
}

export type BookingType = typeof schema.bookingTypes.$inferSelect;

/** Session types a visitor may book, in display order. */
export async function getActiveBookingTypes(): Promise<BookingType[]> {
  return db
    .select()
    .from(schema.bookingTypes)
    .where(eq(schema.bookingTypes.active, true))
    .orderBy(asc(schema.bookingTypes.sortOrder));
}

/** An active type by slug, or null. */
export async function findActiveBookingType(slug: string): Promise<BookingType | null> {
  const [row] = await db
    .select()
    .from(schema.bookingTypes)
    .where(and(eq(schema.bookingTypes.slug, slug), eq(schema.bookingTypes.active, true)))
    .limit(1);
  return row ?? null;
}

/** A type by slug, active or not. Used for bookings that already exist. */
export async function bookingTypeOf(slug: string): Promise<BookingType | null> {
  const [row] = await db.select().from(schema.bookingTypes).where(eq(schema.bookingTypes.slug, slug)).limit(1);
  return row ?? null;
}

/**
 * Loads everything the slot rules need for one Nairobi date and one session type,
 * then generates the slots. The session length comes from the type.
 */
async function slotsForDate(date: string, typeSlug: string, excludeBookingId?: string) {
  const type = await findActiveBookingType(typeSlug);
  if (!type) return { settings: null, slots: [] as Slot[] };
  const settings = { ...(await getSettings()), slotMinutes: type.minutes };
  const today = nairobiDate(new Date());
  const { start, end } = nairobiDayBounds(date);
  const weekday = weekdayOf(date);

  const [rules, blocks, bookings] = await Promise.all([
    db
      .select({
        weekday: schema.availabilityRules.weekday,
        startMinute: schema.availabilityRules.startMinute,
        endMinute: schema.availabilityRules.endMinute,
      })
      .from(schema.availabilityRules)
      .where(eq(schema.availabilityRules.weekday, weekday)),
    db
      .select()
      .from(schema.availabilityBlocks)
      .where(and(lt(schema.availabilityBlocks.startsAt, end), gt(schema.availabilityBlocks.endsAt, start))),
    db
      .select({
        id: schema.bookings.id,
        startsAt: schema.bookings.startsAt,
        blockedUntil: schema.bookings.blockedUntil,
      })
      .from(schema.bookings)
      .where(
        and(
          eq(schema.bookings.status, "confirmed"),
          lt(schema.bookings.startsAt, end),
          gt(schema.bookings.blockedUntil, start)
        )
      ),
  ]);

  const slots = generateSlots({
    date,
    today,
    now: new Date(),
    settings,
    rules,
    blocks: blocks.map((b) => ({ startsAt: b.startsAt, endsAt: b.endsAt })),
    bookings,
    excludeBookingId,
  });
  return { settings, slots };
}

/** Open slots for a date and session type, for the public slot picker. */
export async function getOpenSlots(date: string, typeSlug: string, excludeBookingId?: string): Promise<Slot[]> {
  const { slots } = await slotsForDate(date, typeSlug, excludeBookingId);
  return slots;
}

/** The date range a visitor may pick: today (Nairobi) up to the booking horizon. */
export async function bookingDateRange(): Promise<{ min: string; max: string }> {
  const settings = await getSettings();
  const today = nairobiDate(new Date());
  return { min: today, max: addDays(today, settings.maxDaysAhead) };
}

const bookingInput = z.object({
  startsAt: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Choose a time."),
  name: z.string().trim().min(1, "Enter your name.").max(120),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  phone: z
    .string()
    .trim()
    .max(32)
    .refine((v) => v === "" || /^[+0-9 ()-]{7,32}$/.test(v), "Enter a valid phone number.")
    .optional(),
  organization: z.string().trim().max(160).optional(),
  sector: z.string().trim().max(80).optional(),
  need: z
    .string()
    .trim()
    .max(40)
    .refine((v) => v === "" || NEED_OPTIONS.some((o) => o.value === v), "Choose what you need.")
    .optional(),
  message: z.string().trim().max(2000).optional(),
  consent: z.literal(true, { message: "Please confirm that we may contact you about your booking." }),
  website: z.string().optional(),
  type: z.string().trim().max(40).optional(),
  ...attributionSchema.shape,
});

export type BookingInput = z.infer<typeof bookingInput>;

function emptyToNull(value: string | undefined): string | null {
  return value && value.length > 0 ? value : null;
}

/** Create a booking. The exclusion constraint is the final guard against double-booking. */
export async function createBooking(body: unknown): Promise<
  ServiceResult<{ reference: string; redirectTo: string }>
> {
  const parsed = bookingInput.safeParse(body);
  if (!parsed.success) {
    return { ok: false, status: 400, message: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const v = parsed.data;

  // Bots fill the honeypot. Reject quietly, with nothing to learn from the reply.
  if (v.website) {
    return { ok: false, status: 400, message: "Please check the form and try again." };
  }

  const ipHash = await clientIpHash();
  if (!(await consumeRateLimit(`booking:${ipHash}`, 5, 60 * 60))) {
    return { ok: false, status: 429, message: "You have tried several times. Please wait, or call us." };
  }

  const typeSlug = v.type || DEFAULT_TYPE;
  const type = await findActiveBookingType(typeSlug);
  if (!type) return { ok: false, status: 400, message: "Choose a session type." };

  const startsAt = new Date(v.startsAt);
  const { settings, slots } = await slotsForDate(nairobiDate(startsAt), typeSlug);
  const slot = slots.find((s) => s.startsAt.getTime() === startsAt.getTime());
  if (!slot || !settings) {
    return { ok: false, status: 409, message: HOLD_MESSAGE };
  }

  const reference = makeReference();
  const token = makeToken();
  const now = new Date();

  try {
    await db.transaction(async (tx) => {
      const [booking] = await tx
        .insert(schema.bookings)
        .values({
          reference,
          status: "confirmed",
          typeSlug,
          startsAt: slot.startsAt,
          endsAt: slot.endsAt,
          blockedUntil: new Date(slot.endsAt.getTime() + settings.bufferMinutes * 60 * 1000),
          name: v.name,
          email: v.email,
          phone: emptyToNull(v.phone),
          organization: emptyToNull(v.organization),
          sector: emptyToNull(v.sector),
          need: emptyToNull(v.need),
          message: emptyToNull(v.message),
          consentAt: now,
          manageTokenHash: hashToken(token),
          ipHash,
        })
        .returning({ id: schema.bookings.id });

      await tx.insert(schema.leads).values({
        type: "consultation",
        name: v.name,
        email: v.email,
        phone: emptyToNull(v.phone),
        organization: emptyToNull(v.organization),
        sector: emptyToNull(v.sector),
        need: emptyToNull(v.need),
        message: emptyToNull(v.message),
        consentAt: now,
        sourcePath: safeSourcePath(v.source_path) ?? "/contact#book",
        utmSource: v.utm_source || null,
        utmMedium: v.utm_medium || null,
        utmCampaign: v.utm_campaign || null,
        bookingId: booking.id,
        ipHash,
      });
    });
  } catch (err) {
    if (isExclusionViolation(err)) return { ok: false, status: 409, message: HOLD_MESSAGE };
    throw err;
  }

  const manageUrl = `${siteUrl()}/booking/${reference}?token=${token}`;
  await sendBookingEmails({
    reference,
    typeName: type.name,
    minutes: type.minutes,
    name: v.name,
    email: v.email,
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
    manageUrl,
    need: v.need ?? "",
    phone: v.phone ?? "",
    organization: v.organization ?? "",
    message: v.message ?? "",
  });

  return { ok: true, status: 201, reference, redirectTo: `/booking/${reference}?token=${token}` };
}

/** Finds a booking by reference and manage token. Returns null when either does not match. */
export async function findManagedBooking(reference: string, token: string): Promise<BookingRow | null> {
  if (!token || token.length > 200 || !reference) return null;
  const [row] = await db
    .select()
    .from(schema.bookings)
    .where(
      and(
        eq(schema.bookings.reference, reference.trim().toUpperCase()),
        eq(schema.bookings.manageTokenHash, hashToken(token))
      )
    )
    .limit(1);
  return row ?? null;
}

/** True once the session time has passed. */
export function hasStarted(booking: BookingRow): boolean {
  return booking.startsAt.getTime() < Date.now();
}

/** True when a visitor may still change the booking (cut-off before the session). */
export async function changesOpen(booking: BookingRow): Promise<boolean> {
  const settings = await getSettings();
  const cutoff = booking.startsAt.getTime() - settings.cancelCutoffHours * 60 * 60 * 1000;
  return Date.now() < cutoff;
}

export async function rescheduleBooking(
  reference: string,
  token: string,
  startsAtIso: unknown
): Promise<ServiceResult<{ reference: string; redirectTo: string }>> {
  const booking = await findManagedBooking(reference, token);
  if (!booking || booking.status !== "confirmed") {
    return { ok: false, status: 404, message: "We could not find this booking." };
  }
  if (!(await changesOpen(booking))) {
    return {
      ok: false,
      status: 409,
      message: "Changes close shortly before the session. Please call or WhatsApp us to move it.",
    };
  }
  const startsAt = new Date(String(startsAtIso));
  if (Number.isNaN(startsAt.getTime())) {
    return { ok: false, status: 400, message: "Choose a time." };
  }

  const type = await bookingTypeOf(booking.typeSlug);
  if (!type) return { ok: false, status: 409, message: "This booking can no longer be changed." };
  const { settings, slots } = await slotsForDate(nairobiDate(startsAt), booking.typeSlug, booking.id);
  const slot = slots.find((s) => s.startsAt.getTime() === startsAt.getTime());
  if (!slot || !settings) return { ok: false, status: 409, message: HOLD_MESSAGE };

  const newReference = makeReference();
  const newToken = makeToken();
  const now = new Date();

  try {
    await db.transaction(async (tx) => {
      // Release the old slot first, so the new one may overlap it.
      await tx
        .update(schema.bookings)
        .set({ status: "cancelled", cancelledAt: now, updatedAt: now })
        .where(eq(schema.bookings.id, booking.id));

      const [created] = await tx
        .insert(schema.bookings)
        .values({
          reference: newReference,
          status: "confirmed",
          typeSlug: booking.typeSlug,
          startsAt: slot.startsAt,
          endsAt: slot.endsAt,
          blockedUntil: new Date(slot.endsAt.getTime() + settings.bufferMinutes * 60 * 1000),
          name: booking.name,
          email: booking.email,
          phone: booking.phone,
          organization: booking.organization,
          sector: booking.sector,
          need: booking.need,
          message: booking.message,
          consentAt: booking.consentAt,
          manageTokenHash: hashToken(newToken),
          rescheduledFromId: booking.id,
          ipHash: booking.ipHash,
        })
        .returning({ id: schema.bookings.id });

      await tx
        .update(schema.leads)
        .set({ bookingId: created.id, updatedAt: now })
        .where(eq(schema.leads.bookingId, booking.id));
    });
  } catch (err) {
    if (isExclusionViolation(err)) return { ok: false, status: 409, message: HOLD_MESSAGE };
    throw err;
  }

  await sendRescheduleEmails({
    reference: newReference,
    typeName: type.name,
    minutes: type.minutes,
    name: booking.name,
    email: booking.email,
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
    manageUrl: `${siteUrl()}/booking/${newReference}?token=${newToken}`,
    previousStartsAt: booking.startsAt,
  });

  return { ok: true, status: 200, reference: newReference, redirectTo: `/booking/${newReference}?token=${newToken}` };
}

export async function cancelBooking(reference: string, token: string): Promise<ServiceResult> {
  const booking = await findManagedBooking(reference, token);
  if (!booking) return { ok: false, status: 404, message: "We could not find this booking." };
  if (booking.status === "cancelled") return { ok: true, status: 200 };
  if (booking.status !== "confirmed") {
    return { ok: false, status: 409, message: "This booking can no longer be changed." };
  }
  if (!(await changesOpen(booking))) {
    return {
      ok: false,
      status: 409,
      message: "Cancellation closes shortly before the session. Please call or WhatsApp us.",
    };
  }
  const now = new Date();
  await db
    .update(schema.bookings)
    .set({ status: "cancelled", cancelledAt: now, updatedAt: now })
    .where(eq(schema.bookings.id, booking.id));

  await sendCancellationEmails({
    reference: booking.reference,
    typeName: (await bookingTypeOf(booking.typeSlug))?.name ?? "Consultation",
    name: booking.name,
    email: booking.email,
    startsAt: booking.startsAt,
  });
  return { ok: true, status: 200 };
}

/** The confirmation .ics for a booking the visitor can see. */
export function bookingIcs(booking: BookingRow, typeName: string): string {
  return buildIcs({
    reference: booking.reference,
    startsAt: booking.startsAt,
    endsAt: booking.endsAt,
    summary: `${typeName} with Dovepeak Technologies`,
    description: `Reference ${booking.reference}. Nairobi time. We will confirm the call details by email or WhatsApp.`,
  });
}
