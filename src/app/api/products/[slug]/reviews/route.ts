import { and, avg, count, desc, eq } from "drizzle-orm";
import { connection, NextResponse } from "next/server";
import { getDb } from "@/db";
import { productReviews, products } from "@/db/schema";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  await connection();
  const { slug } = await params;

  try {
    const db = getDb();
    const [product] = await db
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.slug, slug), eq(products.isActive, true)))
      .limit(1);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const [summaryRows, reviews] = await Promise.all([
      db
        .select({
          averageRating: avg(productReviews.rating),
          reviewCount: count(),
        })
        .from(productReviews)
        .where(and(eq(productReviews.productId, product.id), eq(productReviews.status, "approved"))),
      db
        .select({
          id: productReviews.id,
          reviewerName: productReviews.reviewerName,
          rating: productReviews.rating,
          comment: productReviews.comment,
          createdAt: productReviews.createdAt,
        })
        .from(productReviews)
        .where(and(eq(productReviews.productId, product.id), eq(productReviews.status, "approved")))
        .orderBy(desc(productReviews.createdAt), desc(productReviews.id))
        .limit(50),
    ]);
    const summary = summaryRows[0];

    return NextResponse.json({
      averageRating: Number(summary?.averageRating ?? 0),
      reviewCount: summary?.reviewCount ?? 0,
      reviews,
    });
  } catch (error) {
    console.error("Could not load product reviews:", error);
    return NextResponse.json({ error: "Product reviews are temporarily unavailable." }, { status: 503 });
  }
}
