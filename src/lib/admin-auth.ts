
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { connection } from "next/server";

export const adminCookieName = "moodfood_admin";

export const sessionDurationSeconds = 12 * 60 * 60; // 12 hours

function sessionSecret(): Uint8Array {
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "ADMIN_SESSION_SECRET must be at least 32 characters long.",
    );
  }

  return new TextEncoder().encode(secret);
}

/**
 * Get admin token from the incoming HTTP request.
 * connection() prevents prerendering before accessing cookies.
 */
async function getAdminToken(): Promise<string | null> {
  await connection();

  const cookieStore = await cookies();

  return cookieStore.get(adminCookieName)?.value ?? null;
}

/**
 * Generate JWT admin session token.
 */
export async function createAdminSession(adminId: number | string) {
  return new SignJWT({
    role: "admin",
  })
    .setProtectedHeader({
      alg: "HS256",
    })
    .setSubject(String(adminId))
    .setIssuedAt()
    .setExpirationTime(`${sessionDurationSeconds}s`)
    .sign(sessionSecret());
}

/**
 * Verify admin authentication from HTTP-only cookie.
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  const adminId = await getAuthenticatedAdminId();
  return adminId !== null;
}

/**
 * Return authenticated admin ID.
 */
export async function getAuthenticatedAdminId(): Promise<string | null> {
  const token = await getAdminToken();

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, sessionSecret(), {
      algorithms: ["HS256"],
    });

    if (payload.role !== "admin" || !payload.sub) {
      return null;
    }

    return payload.sub;
  } catch {
    return null;
  }
}

/**
 * Clear admin session cookie.
 */
export async function clearAdminSession() {
  await connection();

  const cookieStore = await cookies();

  cookieStore.delete(adminCookieName);
}
