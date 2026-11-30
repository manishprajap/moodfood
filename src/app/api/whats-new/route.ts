import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { whatsNew } from "@/db/schema";
import { fail, json } from "@/lib/cms-http";

// Public storefront read: GET /api/whats-new -> { entries } (published only)
export async function GET() {
  try {
    const entries = await getDb()
      .select()
      .from(whatsNew)
      .where(eq(whatsNew.isPublished, true))
      .orderBy(desc(whatsNew.releasedAt), desc(whatsNew.id));
    return json({ entries });
  } catch (error) {
    console.error("GET /api/whats-new", error);
    return fail("Could not load updates.", 500);
  }
}