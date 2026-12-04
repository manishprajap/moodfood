import { z } from "zod";

const uploadedImagePath = /^\/api\/uploads\/[a-f0-9]{32}\.(jpg|png|webp)$/i;

function isValidProductImage(value: string) {
  if (value === "" || uploadedImagePath.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export const productInput = z.object({
  name: z.string().trim().min(2).max(150),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(180)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens."),
  category: z.string().trim().min(2).max(80),
  cuisine: z.string().trim().min(2).max(80),
  description: z.string().trim().min(5).max(2000),
  price: z.number().int().positive().max(100000),
  pack: z.string().trim().min(1).max(60),
  weightGrams: z.number().int().positive().max(100000),
  vegetarian: z.boolean(),
  frozen: z.boolean(),
  badge: z.string().trim().max(80).nullable(),
  image: z
    .string()
    .trim()
    .max(500)
    .refine(isValidProductImage, "Use an HTTP(S) image URL or upload an image."),
  ingredients: z.string().max(5000).nullable(),
  storageInstructions: z.string().max(2000).nullable(),
  allergenAdvice: z.string().max(2000).nullable(),
  galleryImages: z
    .array(
      z
        .string()
        .trim()
        .max(500)
        .refine(isValidProductImage, "Use an HTTP(S) image URL or uploaded image."),
    )
    .max(10)
    .nullable(),
  nutrition: z
    .object({
      caloriesKcal: z.number().nonnegative().max(10000),
      proteinGrams: z.number().nonnegative().max(1000),
      carbohydratesGrams: z.number().nonnegative().max(1000),
      fatGrams: z.number().nonnegative().max(1000),
    })
    .nullable(),
  translations: z
    .object({
      hi: z
        .object({
          name: z.string().trim().max(150).optional(),
          cuisine: z.string().trim().max(80).optional(),
          description: z.string().trim().max(2000).optional(),
          badge: z.string().trim().max(80).optional(),
          ingredients: z.string().trim().max(5000).optional(),
          storageInstructions: z.string().trim().max(2000).optional(),
          allergenAdvice: z.string().trim().max(2000).optional(),
        })
        .strict()
        .optional(),
    })
    .strict()
    .nullable()
    .optional(),
  isActive: z.boolean(),
});

export const promotionInput = z.object({
  title: z.string().trim().min(2).max(160),
  code: z.string().trim().max(40).nullable(),
  message: z.string().trim().min(3).max(2000),
  enabled: z.boolean(),
});

export const categoryInput = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens."),
  translations: z
    .object({
      hi: z.object({ name: z.string().trim().max(80).optional() }).strict().optional(),
    })
    .strict()
    .nullable()
    .optional(),
});

export const subcategoryInput = categoryInput.extend({
  categoryId: z.coerce.number().int().positive(),
});
