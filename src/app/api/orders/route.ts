import { and, eq, inArray } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import {
  cities,
  countries,
  customerAddresses,
  customers,
  orderItems,
  orders,
  products,
  states,
  transactions,
} from "@/db/schema";
import { advanceOrderHours } from "@/lib/catalog";
import { readSession, SESSION_COOKIE } from "@/lib/otp";
import { createRazorpayOrder, type RazorpayOrder } from "@/lib/razorpay";

const orderRequest = z.object({
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().regex(/^[0-9]{10}$/, "Enter a 10-digit Indian mobile number."),
  deliveryAddressId: z.number().int().positive(),
  requestedDeliveryAt: z.iso.datetime(),
  customerNote: z.string().trim().max(1000).nullable().optional(),
  whatsappUpdatesOptIn: z.boolean().default(false),
  paymentMethod: z.enum(["cod", "razorpay"]),
  items: z
    .array(
      z.object({
        productId: z.string().min(2).max(180),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1)
    .max(25)
    .refine(
      (items) => new Set(items.map((item) => item.productId)).size === items.length,
      "Each product may only appear once.",
    ),
});

export async function POST(request: NextRequest) {
  let sessionPhone: string | null;
  try {
    sessionPhone = readSession(request.cookies.get(SESSION_COOKIE)?.value);
  } catch (error) {
    console.error("Could not verify customer session:", error);
    return NextResponse.json({ error: "Sign-in is unavailable right now." }, { status: 503 });
  }
  if (!sessionPhone) {
    return NextResponse.json({ error: "Sign in before placing an order." }, { status: 401 });
  }

  let input: z.infer<typeof orderRequest>;
  try {
    input = orderRequest.parse(await request.json());
  } catch {
    return NextResponse.json(
      { error: "Check your name, mobile number, address, delivery time, and items." },
      { status: 400 },
    );
  }

  if (input.phone !== sessionPhone) {
    return NextResponse.json({ error: "Use the mobile number linked to your signed-in account." }, { status: 403 });
  }

  const requestedDeliveryAt = new Date(input.requestedDeliveryAt);
  const minimumDeliveryTime = Date.now() + advanceOrderHours * 60 * 60 * 1000;
  if (requestedDeliveryAt.getTime() < minimumDeliveryTime) {
    return NextResponse.json(
      { error: `Please choose a delivery time at least ${advanceOrderHours} hours from now.` },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const databasePhone = `+91${sessionPhone}`;
    const [customer] = await db
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.phone, databasePhone))
      .limit(1);
    if (!customer) {
      return NextResponse.json({ error: "Your account could not be found. Please sign in again." }, { status: 401 });
    }

    const [savedAddress] = await db
      .select({
        addressLine1: customerAddresses.addressLine1,
        addressLine2: customerAddresses.addressLine2,
        city: cities.name,
        state: states.name,
        country: countries.name,
        postalCode: customerAddresses.postalCode,
      })
      .from(customerAddresses)
      .innerJoin(
        cities,
        and(eq(cities.id, customerAddresses.cityId), eq(cities.stateId, customerAddresses.stateId)),
      )
      .innerJoin(
        states,
        and(eq(states.id, customerAddresses.stateId), eq(states.countryId, customerAddresses.countryId)),
      )
      .innerJoin(countries, eq(countries.id, customerAddresses.countryId))
      .where(
        and(
          eq(customerAddresses.id, input.deliveryAddressId),
          eq(customerAddresses.customerId, customer.id),
        ),
      )
      .limit(1);
    if (!savedAddress) {
      return NextResponse.json({ error: "Choose a valid saved delivery address." }, { status: 400 });
    }
    const deliveryAddress = [
      savedAddress.addressLine1,
      savedAddress.addressLine2,
      savedAddress.city,
      savedAddress.state,
      savedAddress.country,
      savedAddress.postalCode,
    ]
      .filter(Boolean)
      .join(", ");

    const requestedIds = input.items.map((item) => item.productId);
    const availableProducts = await db
      .select({
        id: products.id,
        slug: products.slug,
        name: products.name,
        price: products.price,
        weightGrams: products.weightGrams,
      })
      .from(products)
      .where(and(inArray(products.slug, requestedIds), eq(products.isActive, true)));

    if (availableProducts.length !== input.items.length) {
      return NextResponse.json(
        { error: "One or more selected products are no longer available. Please refresh the menu." },
        { status: 409 },
      );
    }

    const productBySlug = new Map(availableProducts.map((product) => [product.slug, product]));
    const selected = input.items.map((item) => ({
      item,
      product: productBySlug.get(item.productId)!,
    }));
    const totalWeightGrams = selected.reduce(
      (sum, entry) => sum + entry.product.weightGrams * entry.item.quantity,
      0,
    );
    if (totalWeightGrams < 1000) {
      return NextResponse.json(
        { error: "The minimum order is 1 kg. Please add more to your bag." },
        { status: 400 },
      );
    }

    const subtotal = selected.reduce(
      (sum, entry) => sum + entry.product.price * entry.item.quantity,
      0,
    );
    const dateStamp = new Date().toISOString().slice(2, 10).replaceAll("-", "");
    const orderNumber = `MF${dateStamp}${randomBytes(3).toString("hex").toUpperCase()}`;
    let razorpayOrder: (RazorpayOrder & { keyId: string }) | null = null;
    if (input.paymentMethod === "razorpay") {
      try {
        razorpayOrder = await createRazorpayOrder(subtotal, orderNumber);
      } catch (error) {
        console.error("Could not start Razorpay payment:", error);
        return NextResponse.json(
          { error: "Online payment could not be started. Please try again or choose Cash on Delivery." },
          { status: 503 },
        );
      }
    }

    await db.transaction(async (transaction) => {
      await transaction
        .update(customers)
        .set({ name: input.customerName })
        .where(eq(customers.id, customer.id));

      const [orderResult] = await transaction.insert(orders).values({
        orderNumber,
        customerId: customer.id,
        customerName: input.customerName,
        phone: databasePhone,
        deliveryAddress,
        requestedDeliveryAt,
        status: "pending",
        paymentStatus: "pending",
        paymentMethod: input.paymentMethod,
        whatsappUpdatesOptIn: input.whatsappUpdatesOptIn,
        subtotal,
        gstAmount: 0,
        total: subtotal,
        customerNote: input.customerNote?.trim() || null,
      });

      const orderId = Number(orderResult.insertId);
      await transaction.insert(orderItems).values(
        selected.map(({ item, product }) => ({
          orderId,
          productId: product.id,
          productName: product.name,
          quantity: item.quantity,
          unitPrice: product.price,
          lineTotal: product.price * item.quantity,
        })),
      );
      await transaction.insert(transactions).values({
        orderId,
        transactionId: razorpayOrder?.id ?? `COD-${orderNumber}`,
        transactionName: `Order ${orderNumber}`,
        paymentGateway: razorpayOrder ? "Razorpay" : "Cash on delivery",
        types: "payment",
        amount: subtotal,
        currency: "INR",
        status: razorpayOrder ? "created" : "pending",
        provider: input.paymentMethod,
        type: "payment",
        gatewayOrderId: razorpayOrder?.id ?? null,
        response: razorpayOrder ? null : "Payment due on delivery",
      });
    });

    return NextResponse.json({
      orderNumber,
      total: subtotal,
      paymentMethod: input.paymentMethod,
      ...(razorpayOrder
        ? {
            razorpay: {
              keyId: razorpayOrder.keyId,
              orderId: razorpayOrder.id,
              amount: razorpayOrder.amount,
              currency: razorpayOrder.currency,
            },
          }
        : {}),
    }, { status: 201 });
  } catch (error) {
    console.error("Could not place order:", error);
    return NextResponse.json(
      { error: "We couldn't save your order. Please try again." },
      { status: 503 },
    );
  }
}
