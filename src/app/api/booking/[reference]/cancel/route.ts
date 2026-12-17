import { NextResponse } from "next/server";
import { cancelBooking } from "@/lib/booking/service";

type Params = { params: Promise<{ reference: string }> };

export async function POST(request: Request, { params }: Params) {
  const { reference } = await params;
  let body: { token?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }
  const token = typeof body.token === "string" ? body.token : "";

  try {
    const result = await cancelBooking(reference, token);
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: result.status });
    }
    return NextResponse.json({ message: "Your consultation has been cancelled." });
  } catch (err) {
    console.error("Cancel failed:", err);
    return NextResponse.json({ message: "We could not cancel your booking. Please call us." }, { status: 500 });
  }
}
