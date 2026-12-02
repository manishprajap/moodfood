import { and, desc, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { orderItems, orders, transactions } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sign in to manage orders." }, { status: 401 });
  }
  try {
    const db = getDb();
    const records = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt), desc(orders.id));
    const ids = records.map((order) => order.id);
    const items = ids.length
      ? await db.select().from(orderItems).where(inArray(orderItems.orderId, ids))
      : [];
    const refundTransactions = ids.length
      ? await db
          .select({ orderId: transactions.orderId, status: transactions.status })
          .from(transactions)
          .where(and(inArray(transactions.orderId, ids), eq(transactions.type, "refund")))
          .orderBy(desc(transactions.createdAt))
      : [];
    const itemsByOrder = new Map<number, typeof items>();
    for (const item of items) {
      const current = itemsByOrder.get(item.orderId) ?? [];
      current.push(item);
      itemsByOrder.set(item.orderId, current);
    }
    const refundStatusByOrder = new Map<number, string>();
    for (const refund of refundTransactions) {
      if (refund.orderId !== null && !refundStatusByOrder.has(refund.orderId)) {
        refundStatusByOrder.set(refund.orderId, refund.status);
      }
    }
    return NextResponse.json({
      orders: records.map((order) => ({
        ...order,
        items: itemsByOrder.get(order.id) ?? [],
        refundStatus: refundStatusByOrder.get(order.id) ?? null,
      })),
    });
  } catch (error) {
    console.error("Could not load orders:", error);
    return NextResponse.json({ error: "Order storage is unavailable. Check the database setup." }, { status: 503 });
  }
}
