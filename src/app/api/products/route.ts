import { asc, eq } from "drizzle-orm";
import { connection, NextResponse } from "next/server";
import { getDb } from "@/db";
import { categories, products } from "@/db/schema";

export async function GET() {
  await connection();
  try {
    const db = getDb();
    const records = await db
      .select({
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
      })
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(asc(products.name));
    const categoryRecords = await db
      .select({ name: categories.name })
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(asc(categories.sortOrder), asc(categories.name));
    return NextResponse.json({
      products: records,
      categories: categoryRecords.map(({ name }) => name.trim()),
    });
  } catch (error) {
    console.error("Could not load storefront products:", error);
    return NextResponse.json(
      { error: "The live menu is temporarily unavailable." },
      { status: 503 },
    );
  }
}
