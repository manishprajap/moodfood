import { desc, eq, inArray } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { readSession, SESSION_COOKIE } from "@/lib/otp";

export async function GET(request: NextRequest) {
  let phone: string | null;
  try {
    phone = readSession(request.cookies.get(SESSION_COOKIE)?.value);
  } catch (error) {
    console.error("Could not verify customer session:", error);
    return NextResponse.json({ error: "Could not verify your sign-in." }, { status: 503 });
  }
  if (!phone) {
    return NextResponse.json({ error: "Sign in to view your orders." }, { status: 401 });
  }

  try {
    const customerOrders = await getDb()
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        status: orders.status,
        paymentStatus: orders.paymentStatus,
        paymentMethod: orders.paymentMethod,
        deliveryAddress: orders.deliveryAddress,
        requestedDeliveryAt: orders.requestedDeliveryAt,
        total: orders.total,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(eq(orders.phone, `+91${phone}`))
      .orderBy(desc(orders.createdAt), desc(orders.id));

    if (customerOrders.length === 0) {
      return NextResponse.json({ orders: [] });
    }

    const items = await getDb()
      .select({
        id: orderItems.id,
        orderId: orderItems.orderId,
        productName: orderItems.productName,
        quantity: orderItems.quantity,
        unitPrice: orderItems.unitPrice,
        lineTotal: orderItems.lineTotal,
      })
      .from(orderItems)
      .where(inArray(orderItems.orderId, customerOrders.map((order) => order.id)))
      .orderBy(orderItems.id);

    const itemsByOrder = new Map<number, typeof items>();
    for (const item of items) {
      const orderItemsForOrder = itemsByOrder.get(item.orderId) ?? [];
      orderItemsForOrder.push(item);
      itemsByOrder.set(item.orderId, orderItemsForOrder);
    }

    return NextResponse.json({
      orders: customerOrders.map((order) => ({
        ...order,
        items: itemsByOrder.get(order.id) ?? [],
      })),
    });
  } catch (error) {
    console.error("Could not load customer orders:", error);
    return NextResponse.json({ error: "Could not load your orders right now." }, { status: 503 });
  }
}
