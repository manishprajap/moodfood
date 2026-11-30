import { NextResponse } from "next/server";
import { CMS_SCHEMA, isCmsType, listItems, removeItem, saveItem } from "@/lib/cms-store";

type Ctx = { params: Promise<{ type: string }> };

// TODO: protect POST/DELETE with your admin session check.
// GET is public so the storefront can read the same data.

/** GET /api/cms/why-us | about-us | faq  ->  { items: [...] }
 *  Add ?active=1 on the storefront to only get published items. */
export async function GET(req: Request, { params }: Ctx) {
  const { type } = await params;
  if (!isCmsType(type)) return NextResponse.json({ error: "Unknown content type" }, { status: 404 });

  let items = await listItems(type);
  if (new URL(req.url).searchParams.get("active") === "1") items = items.filter((i) => i.active);
  return NextResponse.json({ items });
}

/** POST creates an item, or updates it when the body contains an `id`. */
export async function POST(req: Request, { params }: Ctx) {
  const { type } = await params;
  if (!isCmsType(type)) return NextResponse.json({ error: "Unknown content type" }, { status: 404 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });

  const { fields, required } = CMS_SCHEMA[type];
  const clean: Record<string, string | number | boolean> = {};
  for (const key of fields) clean[key] = typeof body[key] === "string" ? body[key].trim() : "";

  const missing = required.filter((k) => !clean[k]);
  if (missing.length) return NextResponse.json({ error: `Missing: ${missing.join(", ")}` }, { status: 400 });

  const order = Number(body.order);
  const item = await saveItem(type, {
    ...clean,
    id: typeof body.id === "string" ? body.id : undefined,
    order: Number.isFinite(order) ? order : 0,
    active: body.active !== false,
  });
  return NextResponse.json({ item }, { status: body.id ? 200 : 201 });
}

/** DELETE /api/cms/faq?id=... */
export async function DELETE(req: Request, { params }: Ctx) {
  const { type } = await params;
  if (!isCmsType(type)) return NextResponse.json({ error: "Unknown content type" }, { status: 404 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const ok = await removeItem(type, id);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}