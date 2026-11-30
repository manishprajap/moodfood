import { asc, eq } from "drizzle-orm";
import {  getDb } from "@/db"; // adjust to your Drizzle client
import { cmsFaq } from "@/db/schema"; // adjust to your schema file
import { isAdmin } from "@/lib/cms-auth";
import { fail, json, readCommon, readId, toApi, unauthorized, validate } from "@/lib/cms-http";

const SPEC = {
  question: { max: 300, required: true },
  answer: { max: 5000, required: true },
};

// GET /api/cms/faq  -> { items }   (public: published only, admin: everything)
export async function GET(req: Request) {
  try {
    const admin = await isAdmin(req);
    const db = await getDb();
    const rows = await db
      .select()
      .from(cmsFaq)
      .where(admin ? undefined : eq(cmsFaq.isActive, true))
      .orderBy(asc(cmsFaq.displayOrder), asc(cmsFaq.id));
    return json({ items: rows.map(toApi) });
  } catch (error) {
    console.error("GET /api/cms/faq", error);
    return fail("Could not load FAQ content", 500);
  }
}

// POST /api/cms/faq  -> create, or update when body.id is present
export async function POST(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  const body = await req.json().catch(() => null);

  const parsed = validate(body, SPEC);
  if ("error" in parsed) return fail(parsed.error);
  const common = readCommon(body);
  if ("error" in common) return fail(common.error);

  const data = {
    question: parsed.values.question!,
    answer: parsed.values.answer!,
    displayOrder: common.order,
    isActive: common.active,
  };

  try {
    let id = common.id;
    const db = await getDb();
    if (id) await db.update(cmsFaq).set(data).where(eq(cmsFaq.id, id));
    else [{ insertId: id }] = await db.insert(cmsFaq).values(data);

    const [row] = await db.select().from(cmsFaq).where(eq(cmsFaq.id, id!));
    if (!row) return fail("Item not found", 404);
    return json({ item: toApi(row) }, common.id ? 200 : 201);
  } catch (error) {
    console.error("POST /api/cms/faq", error);
    return fail("Could not save FAQ content", 500);
  }
}

// DELETE /api/cms/faq?id=3
export async function DELETE(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  const id = readId(req);
  if (!id) return fail("Missing or invalid id");
  try {
    const db = await getDb();
    await db.delete(cmsFaq).where(eq(cmsFaq.id, id));
    return json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/cms/faq", error);
    return fail("Could not delete item", 500);
  }
}
