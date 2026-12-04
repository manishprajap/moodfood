import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db"; // adjust to your Drizzle client
import { cmsAboutUs } from "@/db/schema"; // adjust to your schema file
import { isAdmin } from "@/lib/cms-auth";
import { fail, json, readCommon, readId, toApi, unauthorized, validate } from "@/lib/cms-http";
import { parseHindiTranslations } from "@/lib/localized-content";
const SPEC = {
  title: { max: 150, required: true },
  body: { max: 10000, required: true },
  imageUrl: { max: 500 },
};

// GET /api/cms/about-us  -> { items }   (public: published only, admin: everything)
export async function GET(req: Request) {
  try {
    const admin = await isAdmin(req);
    const db = await getDb();
    const rows = await db
      .select()
      .from(cmsAboutUs)
      .where(admin ? undefined : eq(cmsAboutUs.isActive, true))
      .orderBy(asc(cmsAboutUs.displayOrder), asc(cmsAboutUs.id));
    return json({ items: rows.map(toApi) });
  } catch (error) {
    console.error("GET /api/cms/about-us", error);
    return fail("Could not load About Us content", 500);
  }
}

// POST /api/cms/about-us  -> create, or update when body.id is present
export async function POST(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  const body = await req.json().catch(() => null);

  const parsed = validate(body, SPEC);
  if ("error" in parsed) return fail(parsed.error);
  const common = readCommon(body);
  if ("error" in common) return fail(common.error);
  const translations = parseHindiTranslations<"title" | "body">(
    body.translations,
    { title: 150, body: 10000 },
  );
  if ("error" in translations) return fail(translations.error);

  const data = {
    title: parsed.values.title!,
    body: parsed.values.body!,
    imageUrl: parsed.values.imageUrl,
    displayOrder: common.order,
    isActive: common.active,
    ...(translations.value === undefined ? {} : { translations: translations.value }),
  };

  try {
    let id = common.id;
    const db = await getDb();
    if (id) await db.update(cmsAboutUs).set(data).where(eq(cmsAboutUs.id, id));
    else [{ insertId: id }] = await db.insert(cmsAboutUs).values(data);

    const [row] = await db.select().from(cmsAboutUs).where(eq(cmsAboutUs.id, id!));
    if (!row) return fail("Item not found", 404);
    return json({ item: toApi(row) }, common.id ? 200 : 201);
  } catch (error) {
    console.error("POST /api/cms/about-us", error);
    return fail("Could not save About Us content", 500);
  }
}

// DELETE /api/cms/about-us?id=3
export async function DELETE(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  const id = readId(req);
  if (!id) return fail("Missing or invalid id");
  try {
    const db = await getDb();
    await db.delete(cmsAboutUs).where(eq(cmsAboutUs.id, id));
    return json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/cms/about-us", error);
    return fail("Could not delete item", 500);
  }
}