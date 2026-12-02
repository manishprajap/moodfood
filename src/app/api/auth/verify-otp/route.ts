import { NextRequest, NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { otpChallenges } from "@/db/schema";
import {
  OTP_MAX_ATTEMPTS,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  createSession,
  isOtpSecretConfigured,
  isValidIndianMobile,
  matchesOtpHash,
} from "@/lib/otp";

export async function POST(request: NextRequest) {
  let phone = "";
  let code = "";
  try {
    const body = (await request.json()) as { phone?: string; code?: string };
    phone = String(body.phone ?? "").replace(/\D/g, "");
    code = String(body.code ?? "").replace(/\D/g, "");
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  if (!isValidIndianMobile(phone) || code.length !== 4) {
    return NextResponse.json(
      { verified: false, message: "Enter your mobile number and the 4-digit code." },
      { status: 400 },
    );
  }

  if (!isOtpSecretConfigured()) {
    return NextResponse.json(
      { verified: false, message: "Sign-in is not configured yet. Please try again later." },
      { status: 503 },
    );
  }

  const databasePhone = `+91${phone}`;
  try {
    const db = getDb();
    const verification = await db.transaction(async (transaction) => {
      const [challenge] = await transaction
        .select()
        .from(otpChallenges)
        .where(eq(otpChallenges.phone, databasePhone))
        .limit(1)
        .for("update");

      if (!challenge) return "expired";
      if (challenge.expiresAt.getTime() <= Date.now()) {
        await transaction.delete(otpChallenges).where(eq(otpChallenges.id, challenge.id));
        return "expired";
      }
      if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
        await transaction.delete(otpChallenges).where(eq(otpChallenges.id, challenge.id));
        return "locked";
      }
      if (!matchesOtpHash(phone, code, challenge.otpHash)) {
        const attempts = challenge.attempts + 1;
        if (attempts >= OTP_MAX_ATTEMPTS) {
          await transaction.delete(otpChallenges).where(eq(otpChallenges.id, challenge.id));
          return "locked";
        }
        await transaction
          .update(otpChallenges)
          .set({ attempts })
          .where(eq(otpChallenges.id, challenge.id));
        return "invalid";
      }

      await transaction.execute(sql`
        INSERT INTO customers (phone)
        VALUES (${databasePhone})
        ON DUPLICATE KEY UPDATE phone = VALUES(phone)
      `);
      await transaction.delete(otpChallenges).where(eq(otpChallenges.id, challenge.id));
      return "valid";
    });

    if (verification !== "valid") {
      const message = verification === "expired"
        ? "This code has expired. Please request a new one."
        : verification === "locked"
          ? "Too many incorrect attempts. Please request a new code."
          : "That code isn't correct. Please try again.";
      return NextResponse.json(
        { verified: false, message },
        { status: 401 },
      );
    }
  } catch (error) {
    console.error("Could not verify OTP or save verified consumer:", error);
    return NextResponse.json(
      {
        verified: false,
        message: "We couldn't complete sign-in. Please try again.",
      },
      { status: 503 },
    );
  }

  const response = NextResponse.json({ verified: true, message: "You're signed in." });
  response.cookies.set(SESSION_COOKIE, createSession(phone), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}