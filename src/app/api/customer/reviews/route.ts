import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { customers, productReviews, products } from "@/db/schema";
import { readSession, SESSION_COOKIE } from "@/lib/otp";

const reviewSchema = z.object({
  productId: z.string().trim().min(1).max(180),
  reviewerName: z.string().trim().min(2).max(120),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10).max(2000),
});

function isDuplicateKeyError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY";
}

export async function POST(request: NextRequest) {
  let phone: string | null;
  try {
    phone = readSession(request.cookies.get(SESSION_COOKIE)?.value);
  } catch (error) {
    console.error("Could not verify customer session for review:", error);
    return NextResponse.json({ error: "Could not verify your sign-in." }, { status: 503 });
  }
  if (!phone) {
    return NextResponse.json({ error: "Sign in to submit a review." }, { status: 401 });
  }

  let input: z.infer<typeof reviewSchema>;
  try {
    input = reviewSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Enter your name, a rating from 1 to 5, and a review of at least 10 characters." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [customer] = await db
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.phone, `+91${phone}`))
      .limit(1);
    if (!customer) {
      return NextResponse.json({ error: "Your customer account could not be found." }, { status: 404 });
    }

    const [product] = await db
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.slug, input.productId), eq(products.isActive, true)))
      .limit(1);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    await db.insert(productReviews).values({
      productId: product.id,
      customerId: customer.id,
      reviewerName: input.reviewerName,
      rating: input.rating,
      comment: input.comment,
      status: "pending",
    });
    return NextResponse.json({ submitted: true, status: "pending" }, { status: 201 });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return NextResponse.json({ error: "You have already submitted a review for this product." }, { status: 409 });
    }
    console.error("Could not save product review:", error);
    return NextResponse.json({ error: "Your review could not be submitted right now." }, { status: 503 });
  }
}
