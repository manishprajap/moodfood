import { and, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { categories, products } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { categoryInput } from "@/lib/admin-validation";

type RouteContext = { params: Promise<{ id: string }> };

function parseId(id: string) {
  const value = Number(id);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

export async function PUT(request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sign in to manage categories." }, { status: 401 });
  }

  let input: ReturnType<typeof categoryInput.parse>;
  try {
    input = categoryInput.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Enter a valid category name." }, { status: 400 });
  }

  try {
    const { id } = await context.params;
    const categoryId = parseId(id);
    if (categoryId === null) return NextResponse.json({ error: "Category not found." }, { status: 404 });

    const result = await getDb().transaction(async (transaction) => {
      const [current] = await transaction.select().from(categories).where(eq(categories.id, categoryId)).limit(1);
      if (!current) return { type: "not-found" as const };

      if (current.name !== input.name) {
        const [duplicateName] = await transaction
          .select({ id: categories.id })
          .from(categories)
          .where(eq(categories.name, input.name))
          .limit(1);
        if (duplicateName) return { type: "duplicate-name" as const };

        const [ambiguousName] = await transaction
          .select({ id: categories.id })
          .from(categories)
          .where(and(eq(categories.name, current.name), ne(categories.id, categoryId)))
          .limit(1);
        if (ambiguousName) return { type: "ambiguous-name" as const };
      }

      await transaction.update(categories).set({ name: input.name, slug: input.slug }).where(eq(categories.id, categoryId));
      if (current.name !== input.name) {
        await transaction.update(products).set({ category: input.name }).where(eq(products.category, current.name));
      }

      const [category] = await transaction.select().from(categories).where(eq(categories.id, categoryId)).limit(1);
      return category ? { type: "updated" as const, category } : { type: "not-found" as const };
    });

    if (result.type === "not-found") return NextResponse.json({ error: "Category not found." }, { status: 404 });
    if (result.type === "duplicate-name") {
      return NextResponse.json({ error: "Another category already uses this name." }, { status: 409 });
    }
    if (result.type === "ambiguous-name") {
      return NextResponse.json(
        { error: "This category name is shared by another category, so its menu items cannot be safely renamed." },
        { status: 409 },
      );
    }
    return NextResponse.json({ category: result.category });
  } catch (error) {
    console.error("Could not update category:", error);
    const duplicate = error instanceof Error && error.message.includes("Duplicate entry");
    return NextResponse.json(
      { error: duplicate ? "A category with this URL slug already exists." : "The category could not be updated." },
      { status: duplicate ? 409 : 503 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sign in to manage categories." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const categoryId = parseId(id);
    if (categoryId === null) return NextResponse.json({ error: "Category not found." }, { status: 404 });

    const result = await getDb().transaction(async (transaction) => {
      const [category] = await transaction.select().from(categories).where(eq(categories.id, categoryId)).limit(1);
      if (!category) return "not-found";

      const [product] = await transaction
        .select({ id: products.id })
        .from(products)
        .where(eq(products.category, category.name))
        .limit(1);
      if (product) return "in-use";

      await transaction.delete(categories).where(eq(categories.id, categoryId));
      return "deleted";
    });

    if (result === "not-found") return NextResponse.json({ error: "Category not found." }, { status: 404 });
    if (result === "in-use") {
      return NextResponse.json(
        { error: "This category is used by menu items. Reassign or delete those items before deleting the category." },
        { status: 409 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not delete category:", error);
    return NextResponse.json({ error: "The category could not be deleted." }, { status: 503 });
  }
}
