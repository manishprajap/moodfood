import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { productReviews, products } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sign in to manage reviews." }, { status: 401 });
  }

  try {
    const reviews = await getDb()
      .select({
        id: productReviews.id,
        productId: productReviews.productId,
        productName: products.name,
        reviewerName: productReviews.reviewerName,
        rating: productReviews.rating,
        comment: productReviews.comment,
        status: productReviews.status,
        createdAt: productReviews.createdAt,
      })
      .from(productReviews)
      .innerJoin(products, eq(productReviews.productId, products.id))
      .orderBy(desc(productReviews.createdAt), desc(productReviews.id));
    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("Could not load admin product reviews:", error);
    return NextResponse.json({ error: "Product reviews could not be loaded." }, { status: 503 });
  }
}
