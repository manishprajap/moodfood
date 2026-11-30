import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db"; // adjust to your Drizzle client
import { whatsNew } from "@/db/schema"; // adjust to your schema file
import { isAdmin } from "@/lib/cms-auth"; // or your existing admin check
import { fail, json, unauthorized } from "@/lib/cms-http";
import { parseWhatsNewInput } from "@/app/admin/whats-new";

// GET /api/admin/whats-new -> { entries }  (all entries, including unpublished)
export async function GET(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  try {
    const db = await getDb();
    const entries = await db.select().from(whatsNew).orderBy(desc(whatsNew.releasedAt), desc(whatsNew.id));
    return json({ entries });
  } catch (error) {
    console.error("GET /api/admin/whats-new", error);
    return fail("What's New entries could not be loaded.", 500);
  }
}

// POST /api/admin/whats-new -> create
export async function POST(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  const parsed = parseWhatsNewInput(await req.json().catch(() => null));
  if ("error" in parsed) return fail(parsed.error);

  const db = await getDb();
  try {
    const [{ insertId }] = await db.insert(whatsNew).values(parsed.data);
    const [entry] = await db.select().from(whatsNew).where(eq(whatsNew.id, insertId));
    return json({ entry }, 201);
  } catch (error) {
    console.error("POST /api/admin/whats-new", error);
    return fail("The update could not be saved.", 500);
  }
}