import { NextResponse } from "next/server";
import { rescheduleBooking } from "@/lib/booking/service";

type Params = { params: Promise<{ reference: string }> };

export async function POST(request: Request, { params }: Params) {
  const { reference } = await params;
  let body: { token?: unknown; startsAt?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }
  const token = typeof body.token === "string" ? body.token : "";

  try {
    const result = await rescheduleBooking(reference, token, body.startsAt);
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: result.status });
    }
    return NextResponse.json({ reference: result.reference, redirectTo: result.redirectTo });
  } catch (err) {
    console.error("Reschedule failed:", err);
    return NextResponse.json({ message: "We could not move your booking. Please try again." }, { status: 500 });
  }
}
