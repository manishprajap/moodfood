import { NextResponse } from "next/server";

export const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

export const fail = (error: string, status = 400) => json({ error }, status);

export const unauthorized = () => fail("Not signed in", 401);

type Spec = Record<string, { max: number; required?: boolean }>;

/** Trims, length-checks and requires text fields. Empty optional fields become null. */
export function validate(body: unknown, spec: Spec): { values: Record<string, string | null> } | { error: string } {
  if (!body || typeof body !== "object") return { error: "Invalid JSON body" };
  const input = body as Record<string, unknown>;
  const values: Record<string, string | null> = {};
  for (const [key, { max, required }] of Object.entries(spec)) {
    const text = typeof input[key] === "string" ? (input[key] as string).trim() : "";
    if (required && !text) return { error: `${key} is required` };
    if (text.length > max) return { error: `${key} must be ${max} characters or fewer` };
    values[key] = text || null;
  }
  return { values };
}

/** Reads id (optional), display order and active flag from the body. */
export function readCommon(body: Record<string, unknown>): { id?: number; order: number; active: boolean } | { error: string } {
  let id: number | undefined;
  if (body.id !== undefined && body.id !== null && body.id !== "") {
    id = Number(body.id);
    if (!Number.isInteger(id) || id < 1) return { error: "Invalid id" };
  }
  const order = Number(body.order);
  return { id, order: Number.isFinite(order) ? Math.trunc(order) : 0, active: body.active !== false };
}

/** Database row -> API shape (displayOrder/isActive become order/active). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toApi(row: any) {
  const { displayOrder, isActive, ...rest } = row;
  return { ...rest, order: displayOrder, active: isActive };
}

export const readId = (req: Request) => {
  const id = Number(new URL(req.url).searchParams.get("id"));
  return Number.isInteger(id) && id > 0 ? id : null;
};
