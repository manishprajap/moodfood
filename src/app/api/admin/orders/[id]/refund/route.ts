import { randomBytes } from "node:crypto";
import { and, desc, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { orders, transactions } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  createRazorpayRefund,
  isRazorpayConfigured,
  RazorpayRefundHttpError,
} from "@/lib/razorpay";
import { sendOrderRefundWhatsApp } from "@/lib/whatsapp";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sign in to manage orders." }, { status: 401 });
  }
  if (!isRazorpayConfigured()) {
    return NextResponse.json({ error: "Razorpay refunds are not configured." }, { status: 503 });
  }

  const { id } = await context.params;
  const orderId = Number(id);
  if (!Number.isSafeInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  let db: ReturnType<typeof getDb>;
  let reservation:
    | {
        kind: "ready";
        orderNumber: string;
        phone: string;
        amount: number;
        paymentId: string;
        paymentTransactionId: number;
        refundTransactionId: number;
      }
    | {
        kind: "notify_pending";
        orderNumber: string;
        phone: string;
        amount: number;
        refundId: string;
      }
    | {
        kind:
          | "not_found"
          | "cod"
          | "not_paid"
          | "already_requested"
          | "payment_missing"
          | "outcome_unknown";
      };

  try {
    db = getDb();
    reservation = await db.transaction(async (transaction) => {
      const [order] = await transaction
        .select({
          id: orders.id,
          orderNumber: orders.orderNumber,
          phone: orders.phone,
          total: orders.total,
          paymentMethod: orders.paymentMethod,
          paymentStatus: orders.paymentStatus,
        })
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1)
        .for("update");

      if (!order) return { kind: "not_found" };
      if (order.paymentMethod !== "razorpay") return { kind: "cod" };
      if (order.paymentStatus !== "paid") return { kind: "not_paid" };

      const [previousRefund] = await transaction
        .select({
          status: transactions.status,
          providerTransactionId: transactions.providerTransactionId,
        })
        .from(transactions)
        .where(
          and(
            eq(transactions.orderId, orderId),
            eq(transactions.type, "refund"),
            inArray(transactions.status, ["pending", "processed"]),
          ),
        )
        .limit(1);
      if (previousRefund?.status === "pending") {
        if (!previousRefund.providerTransactionId) return { kind: "outcome_unknown" };
        return {
          kind: "notify_pending",
          orderNumber: order.orderNumber,
          phone: order.phone,
          amount: order.total,
          refundId: previousRefund.providerTransactionId,
        };
      }
      if (previousRefund) return { kind: "already_requested" };

      const [payment] = await transaction
        .select({
          id: transactions.id,
          amount: transactions.amount,
          gatewayOrderId: transactions.gatewayOrderId,
          gatewayPaymentId: transactions.gatewayPaymentId,
          providerTransactionId: transactions.providerTransactionId,
        })
        .from(transactions)
        .where(
          and(
            eq(transactions.orderId, orderId),
            eq(transactions.provider, "razorpay"),
            eq(transactions.type, "payment"),
            eq(transactions.status, "captured"),
          ),
        )
        .orderBy(desc(transactions.createdAt))
        .limit(1);

      const paymentId = payment?.gatewayPaymentId ?? payment?.providerTransactionId;
      if (!payment || !paymentId || payment.amount !== order.total) {
        return { kind: "payment_missing" };
      }

      const operationId =
        `REF-${order.orderNumber}-${randomBytes(4).toString("hex").toUpperCase()}`;
      const [inserted] = await transaction.insert(transactions).values({
        orderId,
        transactionId: operationId,
        transactionName: `Full refund for order ${order.orderNumber}`,
        paymentGateway: "Razorpay",
        types: "refund",
        amount: order.total,
        currency: "INR",
        status: "pending",
        provider: "razorpay",
        type: "refund",
        gatewayOrderId: payment.gatewayOrderId,
        gatewayPaymentId: paymentId,
        response: JSON.stringify({ status: "pending", request: "full_refund" }),
      });

      return {
        kind: "ready",
        orderNumber: order.orderNumber,
        phone: order.phone,
        amount: order.total,
        paymentId,
        paymentTransactionId: payment.id,
        refundTransactionId: Number(inserted.insertId),
      };
    });
  } catch (error) {
    console.error("Could not reserve Razorpay refund:", error);
    return NextResponse.json({ error: "The refund could not be started." }, { status: 503 });
  }

  if (reservation.kind === "notify_pending") {
    const whatsappNotification = await sendOrderRefundWhatsApp({
      phone: reservation.phone,
      orderNumber: reservation.orderNumber,
      total: reservation.amount,
      refundId: reservation.refundId,
      refundStatus: "pending",
      adminRequested: true,
    });
    return NextResponse.json(
      {
        ok: true,
        refundStatus: "pending",
        notificationOnly: true,
        whatsappNotification: { status: whatsappNotification },
      },
      { status: 202 },
    );
  }

  if (reservation.kind !== "ready") {
    const messages = {
      not_found: ["Order not found.", 404],
      cod: ["Cash on Delivery refunds must be handled manually.", 400],
      not_paid: ["Only paid orders can be refunded.", 409],
      already_requested: ["A refund has already been processed for this order.", 409],
      payment_missing: ["The captured Razorpay payment could not be found.", 409],
      outcome_unknown: ["The refund outcome is not confirmed. Check Razorpay before notifying or retrying.", 409],
    } as const;
    const [error, status] = messages[reservation.kind];
    return NextResponse.json({ error }, { status });
  }

  let refund: Awaited<ReturnType<typeof createRazorpayRefund>>;
  try {
    refund = await createRazorpayRefund(
      reservation.paymentId,
      reservation.amount * 100,
      reservation.orderNumber,
    );
  } catch (error) {
    if (error instanceof RazorpayRefundHttpError && error.status < 500) {
      try {
        await db
          .update(transactions)
          .set({
            status: "failed",
            failureReason: error.message,
            response: JSON.stringify({ status: error.status, error: error.message }),
          })
          .where(eq(transactions.id, reservation.refundTransactionId));
      } catch (databaseError) {
        console.error("Razorpay rejected the refund, but the result could not be recorded:", databaseError);
        return NextResponse.json(
          { error: "Razorpay rejected the refund, but its result could not be recorded." },
          { status: 503 },
        );
      }
      return NextResponse.json({ error: "Razorpay rejected the refund request." }, { status: 502 });
    }

    console.error("Could not confirm Razorpay refund outcome:", error);
    return NextResponse.json(
      { error: "The refund outcome could not be confirmed. Check Razorpay before retrying." },
      { status: 503 },
    );
  }

  try {
    await db.transaction(async (transaction) => {
      await transaction
        .update(transactions)
        .set({
          status: refund.status,
          providerTransactionId: refund.id,
          gatewayPaymentId: reservation.paymentId,
          paidAt: refund.status === "processed" ? new Date() : null,
          response: JSON.stringify(refund),
          failureReason: refund.status === "failed" ? "Razorpay reported a failed refund." : null,
        })
        .where(eq(transactions.id, reservation.refundTransactionId));

      if (refund.status === "processed") {
        await transaction
          .update(transactions)
          .set({ status: "refunded" })
          .where(eq(transactions.id, reservation.paymentTransactionId));
        await transaction
          .update(orders)
          .set({ paymentStatus: "refunded" })
          .where(eq(orders.id, orderId));
      }
    });
  } catch (error) {
    console.error("Razorpay returned a refund but its result could not be saved:", error);
    return NextResponse.json(
      { error: "Razorpay returned a refund, but its result could not be saved. Check transactions before retrying." },
      { status: 503 },
    );
  }

  if (refund.status === "failed") {
    return NextResponse.json({ error: "Razorpay reported that the refund failed." }, { status: 502 });
  }

  const whatsappNotification = await sendOrderRefundWhatsApp({
    phone: reservation.phone,
    orderNumber: reservation.orderNumber,
    total: reservation.amount,
    refundId: refund.id,
    refundStatus: refund.status,
    adminRequested: true,
  });
  return NextResponse.json(
    {
      ok: true,
      refundStatus: refund.status,
      whatsappNotification: { status: whatsappNotification },
    },
    { status: refund.status === "pending" ? 202 : 200 },
  );
}
