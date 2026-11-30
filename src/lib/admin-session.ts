// lib/admin-session.ts (keep your current file name/location)
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

export const adminCookieName = "moodfood_admin";
export const sessionDurationSeconds = 12 * 60 * 60; // 12 hours

const ADMIN_ROLE = "admin";
const TOKEN_ISSUER = "moodfood";
const TOKEN_AUDIENCE = "moodfood-admin";

/** Cookie settings used for both setting and clearing, so the browser always matches them. */
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

function sessionSecret(): Uint8Array {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters long.");
  }
  return new TextEncoder().encode(secret);
}

/** Creates a signed admin session token. */
export async function createAdminSession(adminId: number | string): Promise<string> {
  return new SignJWT({ role: ADMIN_ROLE })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(adminId))
    .setIssuer(TOKEN_ISSUER)
    .setAudience(TOKEN_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${sessionDurationSeconds}s`)
    .sign(sessionSecret());
}

/**
 * Checks a token and returns the admin ID, or null if the token is invalid or expired.
 * Exported so middleware can use it with `request.cookies.get(adminCookieName)?.value`.
 * A missing or short ADMIN_SESSION_SECRET throws instead of quietly logging everyone out.
 */
export async function verifyAdminToken(token: string): Promise<string | null> {
  const secret = sessionSecret();
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
      issuer: TOKEN_ISSUER,
      audience: TOKEN_AUDIENCE,
    });
    if (payload.role !== ADMIN_ROLE || typeof payload.sub !== "string" || !payload.sub) {
      return null;
    }
    return payload.sub;
  } catch {
    return null;
  }
}

/** Returns the signed-in admin's ID from the HTTP-only cookie, or null. */
export async function getAuthenticatedAdminId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(adminCookieName)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

/** True when a valid admin session cookie is present. */
export async function isAdminAuthenticated(): Promise<boolean> {
  return (await getAuthenticatedAdminId()) !== null;
}

/** Signs the admin in: creates the token and stores it in an HTTP-only cookie. Use in a route handler or server action. */
export async function setAdminSession(adminId: number | string): Promise<void> {
  const token = await createAdminSession(adminId);
  const cookieStore = await cookies();
  cookieStore.set(adminCookieName, token, { ...cookieOptions, maxAge: sessionDurationSeconds });
}

/** Signs the admin out. Use in a route handler or server action. */
export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(adminCookieName, "", { ...cookieOptions, maxAge: 0 });
}