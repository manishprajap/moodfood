
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getAuthenticatedAdminId } from "@/lib/admin-auth";

export async function GET() {
  await connection();

  try {
    const adminId = await getAuthenticatedAdminId();

    if (!adminId) {
      return NextResponse.json(
        {
          success: false,
          authenticated: false,
          message: "Unauthorized",
        },
        { status: 401 },
      );
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      admin: {
        id: adminId,
      },
    });
  } catch (error) {
    console.error("Admin auth check error:", error);

    return NextResponse.json(
      {
        success: false,
        authenticated: false,
        message: "Authentication check failed",
      },
      { status: 500 },
    );
  }
}
