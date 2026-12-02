import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { eq } from "drizzle-orm";
import { closeDb, getDb } from "./index";
import { products as productRows } from "./schema";
import { products } from "../lib/catalog";

async function seed() {
  const db = getDb();
  let inserted = 0;
  let updated = 0;
  for (const product of products) {
    const [existing] = await db
      .select({ id: productRows.id })
      .from(productRows)
      .where(eq(productRows.slug, product.id))
      .limit(1);

    const labelValues = {
      name: product.name,
      category: product.category,
      description: product.description,
      price: product.price,
      pack: product.pack,
      weightGrams: product.weightGrams,
      vegetarian: product.vegetarian,
      frozen: product.frozen,
      ingredients: product.ingredients ?? null,
      storageInstructions: product.storageInstructions ?? null,
      allergenAdvice: product.allergenAdvice ?? null,
    };
    const values = {
      ...labelValues,
      slug: product.id,
      cuisine: product.cuisine,
      badge: product.badge ?? null,
      image: product.image,
      galleryImages: product.galleryImages ?? null,
      nutrition: null,
    };

    if (existing) {
      await db.update(productRows).set(labelValues).where(eq(productRows.id, existing.id));
      if (product.galleryImages) {
        await db
          .update(productRows)
          .set({ galleryImages: product.galleryImages })
          .where(eq(productRows.id, existing.id));
      }
      if (product.id === "mughlai-chicken-curry") {
        await db
          .update(productRows)
          .set({ image: product.image })
          .where(eq(productRows.id, existing.id));
      }
      updated += 1;
      continue;
    }

    await db.insert(productRows).values({ ...values, isActive: true });
    inserted += 1;
  }
  console.info(`Added ${inserted} products and updated ${updated} existing products.`);
}

async function main() {
  try {
    await seed();
  } catch (error) {
    console.error("Mood Food database seed failed:", error);
    process.exitCode = 1;
  } finally {
    await closeDb();
  }
}

void main();
