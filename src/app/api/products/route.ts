import { asc, avg, count, eq } from "drizzle-orm";
import { connection, NextResponse } from "next/server";
import { getDb } from "@/db";
import { categories, productReviews, products } from "@/db/schema";

export async function GET() {
  await connection();
  try {
    const db = getDb();
    const [records, categoryRecords, ratingRecords] = await Promise.all([
      db
        .select({
          databaseId: products.id,
          id: products.slug,
          name: products.name,
          category: products.category,
          cuisine: products.cuisine,
          description: products.description,
          price: products.price,
          pack: products.pack,
          weightGrams: products.weightGrams,
          vegetarian: products.vegetarian,
          frozen: products.frozen,
          badge: products.badge,
          image: products.image,
          ingredients: products.ingredients,
          storageInstructions: products.storageInstructions,
          allergenAdvice: products.allergenAdvice,
          galleryImages: products.galleryImages,
          nutrition: products.nutrition,
          translations: products.translations,
        })
        .from(products)
        .where(eq(products.isActive, true))
        .orderBy(asc(products.name)),
      db
        .select({ name: categories.name, translations: categories.translations })
        .from(categories)
        .where(eq(categories.isActive, true))
        .orderBy(asc(categories.sortOrder), asc(categories.name)),
      db
        .select({
          productId: productReviews.productId,
          averageRating: avg(productReviews.rating),
          ratingCount: count(),
        })
        .from(productReviews)
        .where(eq(productReviews.status, "approved"))
        .groupBy(productReviews.productId),
    ]);
    const ratingsByProduct = new Map(ratingRecords.map((rating) => [rating.productId, rating]));
    return NextResponse.json({
      products: records.map(({ databaseId, ...product }) => {
        const rating = ratingsByProduct.get(databaseId);
        return {
          ...product,
          ratingAverage: Number(rating?.averageRating ?? 0),
          ratingCount: rating?.ratingCount ?? 0,
        };
      }),
      categories: categoryRecords.map(({ name, translations }) => ({ name: name.trim(), translations })),
    });
  } catch (error) {
    console.error("Could not load storefront products:", error);
    return NextResponse.json(
      { error: "The live menu is temporarily unavailable." },
      { status: 503 },
    );
  }
}
