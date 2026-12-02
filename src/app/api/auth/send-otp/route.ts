import { NextResponse } from "next/server";
import { lte } from "drizzle-orm";
import { getDb } from "@/db";
import { otpChallenges } from "@/db/schema";
import {
  OTP_TTL_SECONDS,
  generateOtp,
  hashOtp,
  isOtpSecretConfigured,
  isValidIndianMobile,
} from "@/lib/otp";

const PRODUCTION_DELIVERY_NOT_CONFIGURED =
  "OTP delivery is not configured. Configure an SMS provider for production sign-in.";

export async function POST(request: Request) {
  let phone = "";
  try {
    const body = (await request.json()) as { phone?: string };
    phone = String(body.phone ?? "").replace(/\D/g, "");
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  if (!isValidIndianMobile(phone)) {
    return NextResponse.json(
      { message: "Please enter a valid 10-digit mobile number." },
      { status: 400 },
    );
  }

  if (!isOtpSecretConfigured()) {
    return NextResponse.json(
      { message: "OTP_SECRET is not configured for sign-in." },
      { status: 503 },
    );
  }

  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { message: PRODUCTION_DELIVERY_NOT_CONFIGURED },
      { status: 503 },
    );
  }

  const otp = generateOtp();
  const databasePhone = `+91${phone}`;
  const otpHash = hashOtp(phone, otp);
  const expiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000);

  try {
    const db = getDb();
    await db
      .delete(otpChallenges)
      .where(lte(otpChallenges.expiresAt, new Date()));
    await db
      .insert(otpChallenges)
      .values({ phone: databasePhone, otpHash, expiresAt, attempts: 0 })
      .onDuplicateKeyUpdate({ set: { otpHash, expiresAt, attempts: 0 } });

    return NextResponse.json({
      message: "Development OTP generated. No message was sent.",
      demoOtp: otp,
    });
  } catch (error) {
    console.error("Could not save development OTP challenge:", error);
    return NextResponse.json(
      {
        message:
          "Could not start sign-in. Please ensure MySQL is running and the database migrations are applied.",
      },
      { status: 503 },
    );
  }
}