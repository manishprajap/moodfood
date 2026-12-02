import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { sendOrderReceiptWhatsApp } from "@/lib/whatsapp";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sign in to manage orders." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const orderId = Number(id);
    if (!Number.isSafeInteger(orderId) || orderId <= 0) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const db = getDb();
    const [order] = await db
      .select({
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        phone: orders.phone,
        deliveryAddress: orders.deliveryAddress,
        requestedDeliveryAt: orders.requestedDeliveryAt,
        status: orders.status,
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
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

    const items = await db
      .select({
        productName: orderItems.productName,
        quantity: orderItems.quantity,
        unitPrice: orderItems.unitPrice,
        lineTotal: orderItems.lineTotal,
      })
      .from(orderItems)
      .where(eq(orderItems.orderId, orderId));

    const status = await sendOrderReceiptWhatsApp({
      ...order,
      items,
      optedIn: order.whatsappUpdatesOptIn,
      adminRequested: true,
    });
    return NextResponse.json({ whatsappInvoice: { status } });
  } catch (error) {
    console.error("Could not send order receipt:", error);
    return NextResponse.json({ error: "The order receipt could not be sent." }, { status: 503 });
  }
}
