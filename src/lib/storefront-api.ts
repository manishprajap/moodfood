"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/lib/catalog";
import type {
  AboutUsTranslations,
  CategoryTranslations,
  WhatsNewTranslations,
} from "@/lib/localized-content";

/* ---------- Types returned by your API routes ---------- */
export type Promotion = { title: string; code: string | null; message: string };
export type WhatsNewEntry = {
  id: number;
  description: string;
  title: string;
  translations: WhatsNewTranslations | null;
  version: string | null;
  releasedAt: string;
  isPublished: boolean;
};
export type AboutUsEntry = {
  id: number;
  title: string;
  body: string;
  translations: AboutUsTranslations | null;
  imageUrl: string | null;
  order: number;
  active: boolean;
};
export type StorefrontCategory = {
  name: string;
  translations: CategoryTranslations | null;
};
export type WhyUsEntry = {
  id: number;
  title: string;
  description: string;
  icon: string | null;
  order: number;
  active: boolean;
};
export type SiteContent = Partial<Record<"en" | "hi", Record<string, unknown>>>;

export type OrderPayload = {
  customerName: string;
  phone: string;
  deliveryAddressId: number;
  requestedDeliveryAt: string;
  customerNote: string;
  whatsappUpdatesOptIn: boolean;
  paymentMethod: "cod" | "razorpay";
  items: { productId: string; quantity: number }[];
};

export type WhatsAppNotificationStatus = "sent" | "not_opted_in" | "not_configured" | "failed";

export type CustomerProfile = {
  name: string;
};

export type RegisterCustomerInput = {
  name: string;
  email: string;
  phone: string;
};

export type CustomerOrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type CustomerOrder = {
  id: number;
  orderNumber: string;
  status: CustomerOrderStatus;
  paymentStatus: "pending" | "paid" | "refunded";
  paymentMethod: string;
  deliveryAddress: string;
  requestedDeliveryAt: string;
  total: number;
  createdAt: string;
  items: {
    id: number;
    orderId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
};

export type LocationOption = { id: number; name: string };
export type CustomerAddressInput = {
  label: string;
  addressLine1: string;
  addressLine2: string;
};
export type CustomerAddress = CustomerAddressInput & {
  id: number;
  formattedAddress: string;
  isDefault: boolean;
};

export type CreateOrderResponse = {
  orderNumber?: string;
  total?: number;
  paymentMethod?: OrderPayload["paymentMethod"];
  razorpay?: {
    keyId: string;
    orderId: string;
    amount: number;
    currency: string;
  };
  error?: string;
};

export type RazorpayVerificationPayload = {
  orderNumber: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

/* ---------- Low-level helpers ---------- */
async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`${url} responded ${response.status}`);
  return (await response.json()) as T;
}

async function postJson<T extends object>(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as T;
  return { ok: response.ok, data };
}

async function patchJson<T extends object>(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as T;
  return { ok: response.ok, data };
}

async function deleteJson<T extends object>(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as T;
  return { ok: response.ok, data };
}

/* ---------- Database-backed endpoints ---------- */
export const api = {
  products: (signal?: AbortSignal) =>
    getJson<{ products: Product[]; categories: StorefrontCategory[] }>("/api/products", signal),

  searchProducts: (query: string, signal?: AbortSignal) =>
    getJson<{ products: Product[] }>(`/api/products/search?q=${encodeURIComponent(query)}`, signal).then((r) => r.products),

  promotions: (signal?: AbortSignal) =>
    getJson<{ promotions: Promotion[] }>("/api/promotions", signal).then((r) => r.promotions),

  siteContent: (signal?: AbortSignal) =>
    getJson<{ content?: SiteContent }>("/api/site-content", signal).then((r) => r.content ?? null),

  aboutUs: (signal?: AbortSignal) =>
    getJson<{ items?: AboutUsEntry[] }>("/api/cms/about-us", signal).then((r) => r.items ?? []),

  whyUs: (signal?: AbortSignal) =>
    getJson<{ items?: WhyUsEntry[] }>("/api/cms/why-us", signal).then((r) => r.items ?? []),

  whatsNew: (signal?: AbortSignal) =>
    getJson<{ entries?: WhatsNewEntry[] }>("/api/whats-new", signal).then((r) => r.entries ?? []),

  createOrder: (payload: OrderPayload) =>
    postJson<CreateOrderResponse>("/api/orders", payload),

  customerSession: (signal?: AbortSignal) =>
    getJson<{ phone: string | null }>("/api/auth/session", signal),

  customerProfile: (signal?: AbortSignal) =>
    getJson<{ profile: CustomerProfile }>("/api/customer/profile", signal),

  customerOrders: (signal?: AbortSignal) =>
    getJson<{ orders: CustomerOrder[] }>("/api/customer/orders", signal).then((r) => r.orders),

  updateCustomerProfile: (profile: CustomerProfile) =>
    patchJson<{ profile?: CustomerProfile; error?: string }>("/api/customer/profile", profile),

  customerAddresses: (signal?: AbortSignal) =>
    getJson<{ addresses: CustomerAddress[] }>("/api/customer/addresses", signal),

  createCustomerAddress: (address: CustomerAddressInput) =>
    postJson<{ address?: CustomerAddress; error?: string }>("/api/customer/addresses", address),

  setDefaultCustomerAddress: (addressId: number) =>
    patchJson<{ addresses?: CustomerAddress[]; error?: string }>("/api/customer/addresses", { addressId }),

  deleteCustomerAddress: (addressId: number) =>
    deleteJson<{ addresses?: CustomerAddress[]; error?: string }>("/api/customer/addresses", { addressId }),

  countries: (signal?: AbortSignal) =>
    getJson<{ locations: LocationOption[] }>("/api/locations/countries", signal).then((r) => r.locations),

  states: (countryId: number, signal?: AbortSignal) =>
    getJson<{ locations: LocationOption[] }>(`/api/locations/states?countryId=${countryId}`, signal).then((r) => r.locations),

  cities: (stateId: number, signal?: AbortSignal) =>
    getJson<{ locations: LocationOption[] }>(`/api/locations/cities?stateId=${stateId}`, signal).then((r) => r.locations),

  signOut: () =>
    postJson<{ signedOut?: boolean; error?: string }>("/api/auth/signout", {}),

  verifyRazorpayPayment: (payload: RazorpayVerificationPayload) =>
    postJson<{
      verified?: boolean;
      error?: string;
      whatsappNotification?: { status: WhatsAppNotificationStatus };
      whatsappInvoice?: { status: WhatsAppNotificationStatus };
    }>("/api/payments/razorpay/verify", payload),

  sendOtp: (phone: string) =>
    postJson<{ message?: string; demoOtp?: string }>("/api/auth/send-otp", { phone }),

  verifyOtp: (phone: string, code: string) =>
    postJson<{ verified?: boolean; message?: string }>("/api/auth/verify-otp", { phone, code }),

  registerCustomer: (input: RegisterCustomerInput) =>
    postJson<{ message?: string; error?: string }>("/api/customer/register", input),
};

/* ---------- Tiny stale-while-revalidate hook ---------- */
const cache = new Map<string, unknown>();

/**
 * Fetches `fetcher` on mount. Shows the last result for the same `key` instantly
 * (so moving between pages doesn't flash empty) and refreshes it in the background.
 */
export function useApi<T>(key: string, fetcher: (signal: AbortSignal) => Promise<T>) {
  const [state, setState] = useState<{ data: T | null; error: boolean; loading: boolean }>(() => ({
    data: (cache.get(key) as T | undefined) ?? null,
    error: false,
    loading: !cache.has(key),
  }));

  useEffect(() => {
    const controller = new AbortController();
    fetcher(controller.signal)
      .then((data) => {
        cache.set(key, data);
        setState({ data, error: false, loading: false });
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setState((current) => ({ ...current, error: true, loading: false }));
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state;
}