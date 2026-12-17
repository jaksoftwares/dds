import { NextResponse } from "next/server";
import { createBooking } from "@/lib/booking/service";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  try {
    const result = await createBooking(body);
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: result.status });
    }
    return NextResponse.json(
      { reference: result.reference, redirectTo: result.redirectTo },
      { status: result.status }
    );
  } catch (err) {
    console.error("Booking failed:", err);
    return NextResponse.json(
      { message: "We could not save your booking. Please try again, or call or WhatsApp us." },
      { status: 500 }
    );
  }
}
