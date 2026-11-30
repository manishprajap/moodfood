import type { NextRequest } from "next/server";

/**
 * Returns true when the request comes from a signed-in admin.
 * TODO: wire this to the SAME check your /api/admin/session route uses
 * (cookie/JWT verification). Until then it allows everyone, so do not deploy as is.
 */
export async function isAdmin(_req: Request | NextRequest): Promise<boolean> {
  return true;
}