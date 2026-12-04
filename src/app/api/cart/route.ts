import { randomBytes } from "crypto";
import { and, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { cartDetails, carts, products } from "@/db/schema";

const CART_COOKIE = "mf_cart";
const CART_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const MAX_QUANTITY = 4_294_967_295;

type CartItemInput = { productSlug: string; quantity: number };
type Bag = Record<string, number>;

function getCartToken(request: Request) {
  const cookie = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${CART_COOKIE}=`))
    ?.slice(CART_COOKIE.length + 1);
  if (cookie && /^[a-f0-9]{64}$/.test(cookie)) {
    return { token: cookie, shouldSetCookie: false };
  }
  return { token: randomBytes(32).toString("hex"), shouldSetCookie: true };
}

function jsonResponse(
  body: object,
  status: number,
  token: string,
  shouldSetCookie: boolean,
) {
  const response = NextResponse.json(body, { status });
  if (shouldSetCookie) {
    response.cookies.set(CART_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: CART_COOKIE_MAX_AGE,
      path: "/",
    });
  }
  return response;
}

function parseCartItems(body: unknown): CartItemInput[] | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const rawBag = (body as Record<string, unknown>).bag;
  if (!rawBag || typeof rawBag !== "object" || Array.isArray(rawBag)) return null;

  const items: CartItemInput[] = [];
  for (const [rawProductId, rawQuantity] of Object.entries(rawBag)) {
    if (
      rawProductId.length > 180 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(rawProductId)
    ) {
      return null;
    }
    if (
      typeof rawQuantity !== "number" ||
      !Number.isSafeInteger(rawQuantity) ||
      rawQuantity < 1 ||
      rawQuantity > MAX_QUANTITY
    ) {
      return null;
    }
    items.push({ productSlug: rawProductId, quantity: rawQuantity });
  }
  return items;
}

export async function GET(request: Request) {
  const { token, shouldSetCookie } = getCartToken(request);
  try {
    const db = getDb();
    const [cart] = await db.select({ id: carts.id }).from(carts).where(eq(carts.sessionToken, token)).limit(1);
    if (!cart) return jsonResponse({ bag: {} }, 200, token, shouldSetCookie);

    const items = await db
      .select({ productSlug: products.slug, quantity: cartDetails.quantity })
      .from(cartDetails)
      .innerJoin(products, eq(cartDetails.productId, products.id))
      .where(and(eq(cartDetails.cartId, cart.id), eq(products.isActive, true)));
    const bag: Bag = Object.fromEntries(items.map(({ productSlug, quantity }) => [productSlug, quantity]));
    return jsonResponse({ bag }, 200, token, shouldSetCookie);
  } catch (error) {
    console.error("Could not load shopping bag:", error);
    return jsonResponse({ error: "Your saved bag could not be loaded." }, 503, token, shouldSetCookie);
  }
}

export async function PUT(request: Request) {
  const { token, shouldSetCookie } = getCartToken(request);
  const items = parseCartItems(await request.json().catch(() => null));
  if (!items) {
    return jsonResponse({ error: "The shopping bag contents are invalid." }, 400, token, shouldSetCookie);
  }

  try {
    const db = getDb();
    const productSlugs = items.map((item) => item.productSlug);
    const availableProducts = productSlugs.length
      ? await db
          .select({ id: products.id, slug: products.slug, price: products.price })
          .from(products)
          .where(and(inArray(products.slug, productSlugs), eq(products.isActive, true)))
      : [];
    if (availableProducts.length !== items.length) {
      return jsonResponse(
        { error: "One or more products in your bag are no longer available. Refresh the menu and try again." },
        400,
        token,
        shouldSetCookie,
      );
    }

    const productBySlug = new Map(availableProducts.map((product) => [product.slug, product]));
    await db.transaction(async (transaction) => {
      await transaction
        .insert(carts)
        .values({ sessionToken: token })
        .onDuplicateKeyUpdate({ set: { sessionToken: token } });
      const [cart] = await transaction
        .select({ id: carts.id })
        .from(carts)
        .where(eq(carts.sessionToken, token))
        .limit(1);
      if (!cart) throw new Error("The shopping bag could not be initialized.");

      await transaction.delete(cartDetails).where(eq(cartDetails.cartId, cart.id));
      if (items.length) {
        await transaction.insert(cartDetails).values(
          items.map(({ productSlug, quantity }) => {
            const product = productBySlug.get(productSlug);
            if (!product) throw new Error("A product could not be loaded.");
            return {
              cartId: cart.id,
              productId: product.id,
              quantity,
              unitPrice: String(product.price),
            };
          }),
        );
      }
    });

    return jsonResponse({ ok: true }, 200, token, shouldSetCookie);
  } catch (error) {
    console.error("Could not save shopping bag:", error);
    return jsonResponse({ error: "Your bag could not be saved." }, 503, token, shouldSetCookie);
  }
}
