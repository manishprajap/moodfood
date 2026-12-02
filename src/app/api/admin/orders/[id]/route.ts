import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { sendOrderConfirmedWhatsApp, sendOrderReceiptWhatsApp } from "@/lib/whatsapp";

const updateSchema = z.object({
  status: z.enum(["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"]),
  paymentStatus: z.enum(["pending", "paid", "refunded"]).optional(),
});

type RouteContext = { params: Promise<{ id: string }> };

function parseId(id: string) {
  const value = Number(id);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sign in to manage orders." }, { status: 401 });
  }
  let input: z.infer<typeof updateSchema>;
  try {
    input = updateSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Choose a valid order and payment status." }, { status: 400 });
  }
  try {
    const { id } = await context.params;
    const orderId = parseId(id);
    if (orderId === null) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    const db = getDb();
    const [existing] = await db
      .select({
        id: orders.id,
        status: orders.status,
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        phone: orders.phone,
        deliveryAddress: orders.deliveryAddress,
        requestedDeliveryAt: orders.requestedDeliveryAt,
        paymentStatus: orders.paymentStatus,
        paymentMethod: orders.paymentMethod,
        subtotal: orders.subtotal,
        gstAmount: orders.gstAmount,
        total: orders.total,
        whatsappUpdatesOptIn: orders.whatsappUpdatesOptIn,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);
    if (!existing) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    const shouldSendConfirmation = input.status === "confirmed" && existing.status !== "confirmed";
    const paymentStatus = input.paymentStatus ?? existing.paymentStatus;
    const shouldSendInvoice =
      shouldSendConfirmation &&
      (existing.paymentMethod !== "razorpay" || paymentStatus === "paid");
    const items = shouldSendInvoice
      ? await db
          .select({
            productName: orderItems.productName,
            quantity: orderItems.quantity,
            unitPrice: orderItems.unitPrice,
            lineTotal: orderItems.lineTotal,
          })
          .from(orderItems)
          .where(eq(orderItems.orderId, orderId))
      : [];
    await db.update(orders).set(input).where(eq(orders.id, orderId));

    const whatsappNotification =
      shouldSendConfirmation
        ? await sendOrderConfirmedWhatsApp({
            phone: existing.phone,
            customerName: existing.customerName,
            orderNumber: existing.orderNumber,
            total: existing.total,
            optedIn: existing.whatsappUpdatesOptIn,
          })
        : undefined;
    const whatsappInvoice = shouldSendInvoice
      ? await sendOrderReceiptWhatsApp({
          orderNumber: existing.orderNumber,
          customerName: existing.customerName,
          phone: existing.phone,
          deliveryAddress: existing.deliveryAddress,
          requestedDeliveryAt: existing.requestedDeliveryAt,
          status: input.status,
          paymentStatus,
          paymentMethod: existing.paymentMethod,
          subtotal: existing.subtotal,
          gstAmount: existing.gstAmount,
          total: existing.total,
          createdAt: existing.createdAt,
          items,
          optedIn: existing.whatsappUpdatesOptIn,
        })
      : undefined;
    return NextResponse.json({
      ok: true,
      ...(whatsappNotification ? { whatsappNotification: { status: whatsappNotification } } : {}),
      ...(whatsappInvoice ? { whatsappInvoice: { status: whatsappInvoice } } : {}),
    });
  } catch (error) {
    console.error("Could not update order:", error);
    return NextResponse.json({ error: "The order could not be updated." }, { status: 503 });
  }
}
