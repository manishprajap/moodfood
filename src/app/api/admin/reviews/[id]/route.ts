import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { productReviews } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";

type RouteContext = { params: Promise<{ id: string }> };
const statusSchema = z.object({
  status: z.enum(["approved", "rejected"]),
});

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sign in to manage reviews." }, { status: 401 });
  }

  const id = parseId((await params).id);
  if (!id) {
    return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
  }

  let input: z.infer<typeof statusSchema>;
  try {
    input = statusSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Choose an approved or rejected status." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [review] = await db.select({ id: productReviews.id }).from(productReviews).where(eq(productReviews.id, id)).limit(1);
    if (!review) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }
    await db.update(productReviews).set({ status: input.status }).where(eq(productReviews.id, id));
    return NextResponse.json({ id, status: input.status });
  } catch (error) {
    console.error("Could not moderate product review:", error);
    return NextResponse.json({ error: "The review status could not be updated." }, { status: 503 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sign in to manage reviews." }, { status: 401 });
  }

  const id = parseId((await params).id);
  if (!id) {
    return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [review] = await db.select({ id: productReviews.id }).from(productReviews).where(eq(productReviews.id, id)).limit(1);
    if (!review) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }
    await db.delete(productReviews).where(eq(productReviews.id, id));
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Could not delete product review:", error);
    return NextResponse.json({ error: "The review could not be deleted." }, { status: 503 });
  }
}
