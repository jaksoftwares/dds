import { NextResponse } from "next/server";
import { handleSignup } from "@/lib/signup";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  try {
    const result = await handleSignup(body);
    return NextResponse.json({ message: result.message }, { status: result.status });
  } catch (err) {
    console.error("Signup failed:", err);
    return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
  }
}
