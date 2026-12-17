import { NextResponse } from "next/server";
import { bookingDateRange, findManagedBooking, getOpenSlots } from "@/lib/booking/service";
import { formatNairobiTime, isDateString } from "@/lib/booking/time";

export const dynamic = "force-dynamic";

// Open slots for one Nairobi date. Passing ref and token excludes that
// booking's own slot, so a visitor can move a booking to a nearby time.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const date = url.searchParams.get("date") ?? "";
  if (!isDateString(date)) {
    return NextResponse.json({ message: "Choose a valid date." }, { status: 400 });
  }

  const range = await bookingDateRange();
  if (date < range.min || date > range.max) {
    return NextResponse.json({ date, slots: [], message: "That date is not open for booking." }, { headers: noStore });
  }

  let excludeId: string | undefined;
  const ref = url.searchParams.get("ref");
  const token = url.searchParams.get("token");
  if (ref && token) {
    excludeId = (await findManagedBooking(ref, token))?.id;
  }

  const slots = await getOpenSlots(date, excludeId);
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

const noStore = { "Cache-Control": "no-store" };
