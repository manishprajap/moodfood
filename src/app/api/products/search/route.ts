import { and, asc, eq, like, or } from "drizzle-orm";
import { connection, NextResponse } from "next/server";
import { getDb } from "@/db";
import { products } from "@/db/schema";

const MAX_QUERY_LENGTH = 100;
const MAX_RESULTS = 8;

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  if (query.length < 2 || query.length > MAX_QUERY_LENGTH) {
    return NextResponse.json(
      { error: "Search terms must be between 2 and 100 characters." },
      { status: 400 },
    );
  }

  await connection();
  const pattern = `%${query.replace(/[\\%_]/g, "\\$&")}%`;

  try {
    const records = await getDb()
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
        translations: products.translations,
      })
      .from(products)
      .where(
        and(
          eq(products.isActive, true),
          or(
            like(products.name, pattern),
            like(products.slug, pattern),
            like(products.category, pattern),
            like(products.cuisine, pattern),
            like(products.description, pattern),
            like(products.pack, pattern),
            like(products.ingredients, pattern),
            like(products.badge, pattern),
          ),
        ),
      )
      .orderBy(asc(products.name))
      .limit(MAX_RESULTS);

    return NextResponse.json(
      { products: records },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Could not search storefront products:", error);
    return NextResponse.json(
      { error: "Product search is temporarily unavailable." },
      { status: 503 },
    );
  }
}
