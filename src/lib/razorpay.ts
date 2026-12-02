import { createHmac, timingSafeEqual } from "node:crypto";

type RazorpayCredentials = {
  keyId: string;
  keySecret: string;
};

export type RazorpayOrder = {
  id: string;
  amount: number;
  currency: string;
};

export type RazorpayPayment = {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  method?: string;
};

export type RazorpayRefund = {
  id: string;
  payment_id: string;
  amount: number;
  status: "pending" | "processed" | "failed";
};

export class RazorpayRefundHttpError extends Error {
  constructor(readonly status: number) {
    super(`Razorpay refund request failed (${status}).`);
    this.name = "RazorpayRefundHttpError";
  }
}

function credentials(): RazorpayCredentials {
  const keyId = (process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY)?.trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET)?.trim();
  if (!keyId || !keySecret) throw new Error("Razorpay credentials are not configured.");
  return { keyId, keySecret };
}

export function isRazorpayConfigured() {
  return Boolean(
    (process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY)?.trim() &&
    (process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET)?.trim(),
  );
}

function authorization(keyId: string, keySecret: string) {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
}

export async function createRazorpayOrder(
  amountInRupees: number,
  receipt: string,
): Promise<RazorpayOrder & { keyId: string }> {
  const { keyId, keySecret } = credentials();
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: authorization(keyId, keySecret),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountInRupees * 100,
      currency: "INR",
      receipt,
    }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Razorpay order creation failed (${response.status}).`);

  const order = (await response.json()) as RazorpayOrder;
  if (!order.id || order.amount !== amountInRupees * 100 || order.currency !== "INR") {
    throw new Error("Razorpay returned an invalid order.");
  }
  return { ...order, keyId };
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
) {
  const { keySecret } = credentials();
  if (!/^[a-f\d]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest();
  const actual = Buffer.from(signature, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function getRazorpayPayment(paymentId: string): Promise<RazorpayPayment> {
  const { keyId, keySecret } = credentials();
  const response = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: { Authorization: authorization(keyId, keySecret) },
      cache: "no-store",
    },
  );
  if (!response.ok) throw new Error(`Razorpay payment lookup failed (${response.status}).`);
  return (await response.json()) as RazorpayPayment;
}

export async function createRazorpayRefund(
  paymentId: string,
  amountInPaise: number,
  receipt: string,
): Promise<RazorpayRefund> {
  if (!Number.isSafeInteger(amountInPaise) || amountInPaise <= 0) {
    throw new Error("Refund amount must be a positive number of paise.");
  }

  const { keyId, keySecret } = credentials();
  const response = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/refund`,
    {
      method: "POST",
      headers: {
        Authorization: authorization(keyId, keySecret),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountInPaise,
        notes: { receipt },
      }),
      cache: "no-store",
    },
  );
  if (!response.ok) throw new RazorpayRefundHttpError(response.status);

  const refund = (await response.json()) as RazorpayRefund;
  if (
    !refund.id ||
    refund.payment_id !== paymentId ||
    refund.amount !== amountInPaise ||
    !["pending", "processed", "failed"].includes(refund.status)
  ) {
    throw new Error("Razorpay returned an invalid refund.");
  }
  return refund;
}
