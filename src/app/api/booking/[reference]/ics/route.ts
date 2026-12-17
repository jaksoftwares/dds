import { findManagedBooking, bookingIcs } from "@/lib/booking/service";

type Params = { params: Promise<{ reference: string }> };

export async function GET(request: Request, { params }: Params) {
  const { reference } = await params;
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const booking = await findManagedBooking(reference, token);
  if (!booking) {
    return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain" } });
  }
  return new Response(bookingIcs(booking), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="dovepeak-consultation-${booking.reference}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
