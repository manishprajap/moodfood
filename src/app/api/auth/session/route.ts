import { NextRequest, NextResponse } from "next/server";
import { readSession, SESSION_COOKIE } from "@/lib/otp";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  try {
    const phone = readSession(token);
    return NextResponse.json(
      { phone },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Could not read customer session:", error);
    return NextResponse.json({ error: "Could not verify your sign-in." }, { status: 503 });
  }
}
