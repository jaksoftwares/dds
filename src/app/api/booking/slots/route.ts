import { NextResponse } from "next/server";
import {
  bookingDateRange,
  DEFAULT_TYPE,
  findActiveBookingType,
  findManagedBooking,
  getOpenSlots,
} from "@/lib/booking/service";
import { formatNairobiTime, isDateString } from "@/lib/booking/time";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

// Open slots for one Nairobi date and session type. Passing ref and token
// (a manage link) uses that booking's own type and excludes its slot, so a
// visitor can move a booking to a nearby time.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const date = url.searchParams.get("date") ?? "";
  if (!isDateString(date)) {
    return NextResponse.json({ message: "Choose a valid date." }, { status: 400 });
  }

  let typeSlug = url.searchParams.get("type") || DEFAULT_TYPE;
  let excludeId: string | undefined;
  const ref = url.searchParams.get("ref");
  const token = url.searchParams.get("token");
  if (ref && token) {
    const booking = await findManagedBooking(ref, token);
    if (booking) {
      excludeId = booking.id;
      typeSlug = booking.typeSlug;
    }
  }

  if (!(await findActiveBookingType(typeSlug))) {
    return NextResponse.json({ message: "That session type is not available." }, { status: 400, headers: noStore });
  }

  const range = await bookingDateRange();
  if (date < range.min || date > range.max) {
    return NextResponse.json({ date, slots: [], message: "That date is not open for booking." }, { headers: noStore });
  }

  const slots = await getOpenSlots(date, typeSlug, excludeId);
  return NextResponse.json(
    {
      date,
      slots: slots.map((s) => ({
        startsAt: s.startsAt.toISOString(),
        label: formatNairobiTime(s.startsAt),
      })),
    },
    { headers: noStore }
  );
}
