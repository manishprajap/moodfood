
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { connection } from "next/server";

import { getDb } from "@/db";
import { admins } from "@/db/schema";
import { getAuthenticatedAdminId } from "@/lib/admin-auth";

export async function GET() {
  await connection();

  try {
    const adminId = await getAuthenticatedAdminId();

    if (!adminId) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 },
      );
    }

    const db = getDb();

    const [admin] = await db
      .select({
        id: admins.id,
        email: admins.email,
      })
      .from(admins)
      .where(eq(admins.id, Number(adminId)))
      .limit(1);

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Admin account not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      admin,
    });
  } catch (error) {
    console.error("Admin profile error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch admin profile.",
      },
      { status: 500 },
    );
  }
}
