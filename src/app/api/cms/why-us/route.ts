import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db"; // adjust to your Drizzle client
import { cmsWhyUs } from "@/db/schema"; // adjust to your schema file
import { isAdmin } from "@/lib/cms-auth";
import { fail, json, readCommon, readId, toApi, unauthorized, validate } from "@/lib/cms-http";

const SPEC = {
  title: { max: 150, required: true },
  description: { max: 5000, required: true },
  icon: { max: 50 },
};

// GET /api/cms/why-us  -> { items }   (public: published only, admin: everything)
export async function GET(req: Request) {
  try {
    const admin = await isAdmin(req);
    const db = await getDb();
    const rows = await db
      .select()
      .from(cmsWhyUs)
      .where(admin ? undefined : eq(cmsWhyUs.isActive, true))
      .orderBy(asc(cmsWhyUs.displayOrder), asc(cmsWhyUs.id));
    return json({ items: rows.map(toApi) });
  } catch (error) {
    console.error("GET /api/cms/why-us", error);
    return fail("Could not load Why Us content", 500);
  }
}

// POST /api/cms/why-us  -> create, or update when body.id is present
export async function POST(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  const body = await req.json().catch(() => null);

  const parsed = validate(body, SPEC);
  if ("error" in parsed) return fail(parsed.error);
  const common = readCommon(body);
  if ("error" in common) return fail(common.error);

  const data = {
    title: parsed.values.title!,
    description: parsed.values.description!,
    icon: parsed.values.icon,
    displayOrder: common.order,
    isActive: common.active,
  };

  try {
    let id = common.id;
    const db = await getDb();
    if (id) await db.update(cmsWhyUs).set(data).where(eq(cmsWhyUs.id, id));
    else [{ insertId: id }] = await db.insert(cmsWhyUs).values(data);

    const [row] = await db.select().from(cmsWhyUs).where(eq(cmsWhyUs.id, id!));
    if (!row) return fail("Item not found", 404);
    return json({ item: toApi(row) }, common.id ? 200 : 201);
  } catch (error) {
    console.error("POST /api/cms/why-us", error);
    return fail("Could not save Why Us content", 500);
  }
}

// DELETE /api/cms/why-us?id=3
export async function DELETE(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  const id = readId(req);
  if (!id) return fail("Missing or invalid id");
  try {
    const db = await getDb();
    await db.delete(cmsWhyUs).where(eq(cmsWhyUs.id, id));
    return json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/cms/why-us", error);
    return fail("Could not delete item", 500);
  }
}
