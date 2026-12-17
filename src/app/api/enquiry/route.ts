import { NextResponse } from "next/server";
import { handleEnquiry } from "@/lib/enquiry";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  try {
    const result = await handleEnquiry(body, "/contact");
    return NextResponse.json({ message: result.message }, { status: result.ok ? 200 : result.status });
  } catch (err) {
    console.error("Enquiry failed:", err);
    return NextResponse.json(
      { message: "We could not save your message. Please try again, or call or WhatsApp us." },
      { status: 500 }
    );
  }
}
