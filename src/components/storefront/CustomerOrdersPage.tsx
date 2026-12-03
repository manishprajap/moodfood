"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, MapPin, Package, RotateCw, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { api, type CustomerOrder } from "@/lib/storefront-api";
import { useStorefront } from "./context";

function formatOrderDate(value: string, language: "en" | "hi") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(language === "hi" ? "hi-IN" : "en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function CustomerOrdersPage() {
  const { t, language, signedInPhone, sessionLoading, setAccountOpen } = useStorefront();
  const [orderResult, setOrderResult] = useState<{ phone: string; orders: CustomerOrder[] } | null>(null);
  const [failedPhone, setFailedPhone] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    if (sessionLoading) return;
    if (!signedInPhone) return;

    const controller = new AbortController();
    const requestedPhone = signedInPhone;
    api.customerOrders(controller.signal)
      .then((orders) => {
        setOrderResult({ phone: requestedPhone, orders });
        setFailedPhone(null);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailedPhone(requestedPhone);
      });

    return () => controller.abort();
  }, [sessionLoading, signedInPhone, reloadCount]);

  const currentOrders = signedInPhone && orderResult?.phone === signedInPhone
    ? orderResult.orders
    : null;
  const loadError = Boolean(signedInPhone && failedPhone === signedInPhone);
  const loading = sessionLoading || Boolean(signedInPhone && currentOrders === null && !loadError);

  function paymentMethodLabel(paymentMethod: string) {
    return paymentMethod === "cod" ? t.orders.paymentMethod.cod : t.orders.paymentMethod.online;
  }

  return (
    <section className="mx-auto min-h-[65vh] w-full max-w-[1320px] px-5 py-12 sm:px-8 sm:py-16" aria-labelledby="orders-title">
      <div className="rounded-3xl border border-[#e9e1ef] bg-white/90 p-6 shadow-[0_18px_50px_rgba(58,20,98,0.10)] sm:p-10">
        <Link href="/profile" className="inline-flex items-center gap-2 text-xs font-bold text-[#712a82] transition hover:text-[#54205c]">
          <ArrowLeft size={15} /> {t.profile.title}
        </Link>
        <div className="mt-6 flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#f4eff7] text-[#712a82]">
            <Package size={22} />
          </span>
          <div>
            <h1 id="orders-title" className="serif text-3xl sm:text-4xl">{t.orders.heading}</h1>
            <p className="mt-2 text-sm leading-6 text-[#766b7d]">{t.orders.description}</p>
          </div>
        </div>

        {loading ? (
          <p className="mt-8 text-sm text-[#766b7d]" role="status">{t.orders.loading}</p>
        ) : !signedInPhone ? (
          <div className="mt-8 rounded-2xl bg-[#f9f6fb] p-5">
            <p className="text-sm text-[#51465a]">{t.orders.signInPrompt}</p>
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="btn-shine mt-5 rounded-full bg-[#712a82] px-6 py-3 text-xs font-extrabold text-white transition hover:bg-[#54205c]"
            >
              {t.orders.signIn}
            </button>
          </div>
        ) : loadError ? (
          <div className="mt-8 rounded-2xl bg-[#fbefeb] p-5">
            <p className="text-sm text-[#815287]" role="alert">{t.orders.loadError}</p>
            <button
              type="button"
              onClick={() => {
                setFailedPhone(null);
                setReloadCount((count) => count + 1);
              }}
              className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#712a82]"
            >
              <RotateCw size={14} /> {t.orders.retry}
            </button>
          </div>
        ) : currentOrders?.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-[#f9f6fb] p-5">
            <p className="text-sm text-[#51465a]">{t.orders.empty}</p>
            <Link
              href="/products"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#712a82] px-5 py-3 text-xs font-extrabold text-white transition hover:bg-[#54205c]"
            >
              <ShoppingBag size={14} /> {t.orders.browseProducts}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5">
            {currentOrders?.map((order) => (
              <details key={order.id} className="group overflow-hidden rounded-2xl border border-[#e9e1ef]">
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-4 bg-[#f9f6fb] p-4 outline-none transition hover:bg-[#f4eff7] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#712a82] sm:p-5">
                  <div className="min-w-0">
                    <h2 className="text-sm font-extrabold text-[#35153b]">
                      {t.orders.orderNumber} #{order.orderNumber}
                    </h2>
                    <p className="mt-1 text-[11px] text-[#766b7d]">
                      {t.orders.placedAt}: {formatOrderDate(order.createdAt, language)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#eef5e9] px-3 py-1.5 text-[10px] font-bold text-[#637544]">
                      {t.orders.status[order.status]}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-[#766b7d]">
                      {t.orders.paymentStatus[order.paymentStatus]}
                    </span>
                    <span className="text-sm font-extrabold text-[#35153b]">
                      {formatPrice(order.total)}
                    </span>
                    <ChevronDown size={18} className="text-[#712a82] transition-transform group-open:rotate-180" aria-hidden="true" />
                  </div>
                </summary>

                <div className="grid gap-5 p-4 sm:p-5">
                  <div>
                    <h3 className="mb-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#766b7d]">
                      {t.orders.items}
                    </h3>
                    <ul className="grid gap-3">
                      {order.items.map((item) => (
                        <li key={item.id} className="flex items-start justify-between gap-4 text-sm">
                          <div className="min-w-0">
                            <p className="font-bold text-[#35153b]">{item.productName}</p>
                            <p className="mt-1 text-[11px] text-[#766b7d]">
                              {t.orders.quantity}: {item.quantity} × {formatPrice(item.unitPrice)}
                            </p>
                          </div>
                          <span className="shrink-0 font-bold text-[#35153b]">{formatPrice(item.lineTotal)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid gap-4 border-t border-[#e9e1ef] pt-4 sm:grid-cols-2">
                    <div className="flex items-start gap-2 text-xs text-[#766b7d]">
                      <MapPin size={14} className="mt-0.5 shrink-0 text-[#712a82]" />
                      <div>
                        <p className="font-bold text-[#51465a]">{t.orders.deliveryAddress}</p>
                        <p className="mt-1 leading-5">{order.deliveryAddress}</p>
                      </div>
                    </div>
                    <div className="text-xs text-[#766b7d]">
                      <p className="font-bold text-[#51465a]">{t.orders.deliveryAt}</p>
                      <p className="mt-1">{formatOrderDate(order.requestedDeliveryAt, language)}</p>
                      <p className="mt-2">{t.orders.payment}: {paymentMethodLabel(order.paymentMethod)}</p>
                    </div>
                  </div>

                </div>
              </details>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
