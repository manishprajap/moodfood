import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { orderItems, orders, transactions } from "@/db/schema";
import { readSession, SESSION_COOKIE } from "@/lib/otp";
import { getRazorpayPayment, verifyRazorpaySignature } from "@/lib/razorpay";
import { sendOrderConfirmedWhatsApp, sendOrderReceiptWhatsApp } from "@/lib/whatsapp";

const verificationRequest = z.object({
  orderNumber: z.string().min(1).max(32),
  razorpay_order_id: z.string().min(1).max(100),
  razorpay_payment_id: z.string().min(1).max(100),
  razorpay_signature: z.string().regex(/^[a-f\d]{64}$/i),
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
    return NextResponse.json({ error: "Sign in before verifying a payment." }, { status: 401 });
  }

  let input: z.infer<typeof verificationRequest>;
  try {
    input = verificationRequest.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid payment verification details." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [record] = await db
      .select({
        transactionId: transactions.id,
        gatewayOrderId: transactions.gatewayOrderId,
        amount: transactions.amount,
        orderId: orders.id,
        orderNumber: orders.orderNumber,
        phone: orders.phone,
        deliveryAddress: orders.deliveryAddress,
        requestedDeliveryAt: orders.requestedDeliveryAt,
        paymentStatus: orders.paymentStatus,
        status: orders.status,
        paymentMethod: orders.paymentMethod,
        customerName: orders.customerName,
        subtotal: orders.subtotal,
        gstAmount: orders.gstAmount,
        total: orders.total,
        whatsappUpdatesOptIn: orders.whatsappUpdatesOptIn,
        createdAt: orders.createdAt,
      })
      .from(transactions)
      .innerJoin(orders, eq(transactions.orderId, orders.id))
      .where(
        and(
          eq(orders.orderNumber, input.orderNumber),
          eq(transactions.provider, "razorpay"),
          eq(transactions.gatewayOrderId, input.razorpay_order_id),
        ),
      )
      .limit(1);

    if (!record || record.phone !== `+91${sessionPhone}`) {
      return NextResponse.json({ error: "Payment order was not found for this account." }, { status: 404 });
    }

    if (!verifyRazorpaySignature(
      input.razorpay_order_id,
      input.razorpay_payment_id,
      input.razorpay_signature,
    )) {
      return NextResponse.json({ error: "Payment signature is invalid." }, { status: 400 });
    }

    if (record.paymentStatus === "paid") {
      return NextResponse.json({ verified: true, orderNumber: record.orderNumber });
    }

    const payment = await getRazorpayPayment(input.razorpay_payment_id);
    if (
      payment.id !== input.razorpay_payment_id ||
      payment.order_id !== input.razorpay_order_id ||
      payment.amount !== record.amount * 100 ||
      payment.currency !== "INR"
    ) {
      return NextResponse.json({ error: "Payment details do not match the order." }, { status: 400 });
    }

    if (payment.status !== "captured") {
      const knownStatuses = ["created", "authorized", "failed", "refunded"] as const;
      if (knownStatuses.includes(payment.status as (typeof knownStatuses)[number])) {
        await db
          .update(transactions)
          .set({
            status: payment.status as (typeof knownStatuses)[number],
            providerTransactionId: payment.id,
            gatewayPaymentId: payment.id,
            paymentMode: payment.method ?? null,
            response: JSON.stringify({ status: payment.status, method: payment.method ?? null }),
            failureReason: payment.status === "failed" ? "Razorpay payment failed." : null,
          })
          .where(eq(transactions.id, record.transactionId));
      }
      return NextResponse.json({ error: "Payment has not been captured yet." }, { status: 409 });
    }

    const items = record.whatsappUpdatesOptIn
      ? await db
          .select({
            productName: orderItems.productName,
            quantity: orderItems.quantity,
            unitPrice: orderItems.unitPrice,
            lineTotal: orderItems.lineTotal,
          })
          .from(orderItems)
          .where(eq(orderItems.orderId, record.orderId))
      : [];

    await db.transaction(async (transaction) => {
      await transaction
        .update(transactions)
        .set({
          status: "captured",
          providerTransactionId: payment.id,
          gatewayPaymentId: payment.id,
          paymentMode: payment.method ?? null,
          paidAt: new Date(),
          response: JSON.stringify({ status: payment.status, method: payment.method ?? null }),
          failureReason: null,
        })
        .where(eq(transactions.id, record.transactionId));
      await transaction
        .update(orders)
        .set({ paymentStatus: "paid", status: "confirmed" })
        .where(eq(orders.id, record.orderId));
    });

    const whatsappNotification =
      record.status === "pending"
        ? await sendOrderConfirmedWhatsApp({
            phone: record.phone,
            customerName: record.customerName,
            orderNumber: record.orderNumber,
            total: record.total,
            optedIn: record.whatsappUpdatesOptIn,
          })
        : undefined;
    const whatsappInvoice = await sendOrderReceiptWhatsApp({
      orderNumber: record.orderNumber,
      customerName: record.customerName,
      phone: record.phone,
      deliveryAddress: record.deliveryAddress,
      requestedDeliveryAt: record.requestedDeliveryAt,
      status: "confirmed",
      paymentStatus: "paid",
      paymentMethod: record.paymentMethod,
      subtotal: record.subtotal,
      gstAmount: record.gstAmount,
      total: record.total,
      createdAt: record.createdAt,
      items,
      optedIn: record.whatsappUpdatesOptIn,
    });
    return NextResponse.json({
      verified: true,
      orderNumber: record.orderNumber,
      ...(whatsappNotification ? { whatsappNotification: { status: whatsappNotification } } : {}),
      whatsappInvoice: { status: whatsappInvoice },
    });
  } catch (error) {
    console.error("Could not verify Razorpay payment:", error);
    return NextResponse.json({ error: "Could not verify the payment. Please contact support." }, { status: 503 });
  }
}
