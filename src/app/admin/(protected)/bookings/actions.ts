"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireStaff } from "@/lib/auth/session";
import { sendCancellationEmails } from "@/lib/booking/notify";
import { bookingTypeOf } from "@/lib/booking/service";

const schemaIn = z.object({
  id: z.string().uuid(),
  status: z.enum(["completed", "no_show", "cancelled"]),
});

/** Staff changes to a booking. Every action checks the session first. */
export async function setBookingStatus(formData: FormData): Promise<void> {
  await requireStaff();
  const parsed = schemaIn.safeParse({ id: formData.get("id"), status: formData.get("status") });
  if (!parsed.success) return;

  const [booking] = await db.select().from(schema.bookings).where(eq(schema.bookings.id, parsed.data.id)).limit(1);
  if (!booking || booking.status !== "confirmed") return;

  const now = new Date();
  await db
    .update(schema.bookings)
    .set({
      status: parsed.data.status,
      cancelledAt: parsed.data.status === "cancelled" ? now : null,
      updatedAt: now,
    })
    .where(eq(schema.bookings.id, booking.id));

  if (parsed.data.status === "cancelled") {
    const type = await bookingTypeOf(booking.typeSlug);
    await sendCancellationEmails({
      reference: booking.reference,
      typeName: type?.name ?? "Consultation",
      name: booking.name,
      email: booking.email,
      startsAt: booking.startsAt,
    });
  }
  revalidatePath("/admin/bookings");
}
