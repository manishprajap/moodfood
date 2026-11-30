import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { whatsNew } from "@/db/schema";
import { isAdmin } from "@/lib/cms-auth";
import { fail, json, unauthorized } from "@/lib/cms-http";
import { parseWhatsNewInput } from "@/app/admin/whats-new";

type Ctx = { params: Promise<{ id: string }> }; // Next 14: plain object, drop Promise/await

const parseId = (raw: string) => {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// PATCH (or PUT) /api/admin/whats-new/12 -> update
async function update(req: Request, { params }: Ctx) {
  if (!(await isAdmin(req))) return unauthorized();
  const id = parseId((await params).id);
  if (!id) return fail("Invalid id.");

  const parsed = parseWhatsNewInput(await req.json().catch(() => null));
  if ("error" in parsed) return fail(parsed.error);

  try {
    await getDb().update(whatsNew).set(parsed.data).where(eq(whatsNew.id, id));
    const [entry] = await getDb().select().from(whatsNew).where(eq(whatsNew.id, id));
    if (!entry) return fail("Update not found.", 404);
    return json({ entry });
  } catch (error) {
    console.error("PATCH /api/admin/whats-new/[id]", error);
    return fail("The update could not be saved.", 500);
  }
}
export const PATCH = update;
export const PUT = update;

// DELETE /api/admin/whats-new/12
export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await isAdmin(req))) return unauthorized();
  const id = parseId((await params).id);
  if (!id) return fail("Invalid id.");
  try {
    await getDb().delete(whatsNew).where(eq(whatsNew.id, id));
    return json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/whats-new/[id]", error);
    return fail("The update could not be deleted.", 500);
  }
}