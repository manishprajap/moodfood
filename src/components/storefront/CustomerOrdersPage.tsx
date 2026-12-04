"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, MapPin, Package, RotateCw, Search, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { api, type CustomerOrder } from "@/lib/storefront-api";
import { useStorefront } from "./context";

type OrderStatus = CustomerOrder["status"];
type TimeFilter = "30d" | "thisYear" | "lastYear" | "older";

// Extra labels used by the new layout (kept here so i18n.ts needs no changes)
const copy = {
  en: {
    home: "Home",
    myAccount: "My Account",
    filters: "Filters",
    clearAll: "Clear all",
    orderStatus: "ORDER STATUS",
    orderTime: "ORDER TIME",
    last30: "Last 30 days",
    older: "Older",
    searchPlaceholder: "Search your orders here",
    searchButton: "Search Orders",
    moreItems: "More Items",
    item: "item",
    items: "items",
    noMatches: "No orders match your search or filters.",
  },
  hi: {
    home: "होम",
    myAccount: "मेरा खाता",
    filters: "फ़िल्टर",
    clearAll: "सभी हटाएँ",
    orderStatus: "ऑर्डर स्थिति",
    orderTime: "ऑर्डर का समय",
    last30: "पिछले 30 दिन",
    older: "पुराने",
    searchPlaceholder: "अपने ऑर्डर यहाँ खोजें",
    searchButton: "ऑर्डर खोजें",
    moreItems: "और आइटम",
    item: "आइटम",
    items: "आइटम",
    noMatches: "आपकी खोज या फ़िल्टर से कोई ऑर्डर नहीं मिला।",
  },
} as const;

function formatOrderDate(value: string, language: "en" | "hi") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(language === "hi" ? "hi-IN" : "en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function statusDotClass(status: string) {
  const s = status.toLowerCase();
  if (s.includes("cancel") || s.includes("fail") || s.includes("reject")) return "bg-[#c0392b]";
  if (s.includes("deliver") || s.includes("complete")) return "bg-[#2e9d4f]";
  return "bg-[#e69a1c]";
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function CustomerOrdersPage() {
  const { t, language, signedInPhone, sessionLoading, setAccountOpen } = useStorefront();
  const lang = language === "hi" ? "hi" : "en";
  const c = copy[lang];

  const [orderResult, setOrderResult] = useState<{ phone: string; orders: CustomerOrder[] } | null>(null);
  const [failedPhone, setFailedPhone] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [query, setQuery] = useState("");
  const [statusFilters, setStatusFilters] = useState<OrderStatus[]>([]);
  const [timeFilters, setTimeFilters] = useState<TimeFilter[]>([]);
  // Set after orders load (never during render/prerender)
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (sessionLoading) return;
    if (!signedInPhone) return;

    const controller = new AbortController();
    const requestedPhone = signedInPhone;
    api.customerOrders(controller.signal)
      .then((orders) => {
        setOrderResult({ phone: requestedPhone, orders });
        setNow(Date.now());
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

  const nowMs = now ?? 0;
  const currentYear = new Date(nowMs).getFullYear();
  const statusOptions = Object.keys(t.orders.status) as OrderStatus[];
  const timeOptions: { value: TimeFilter; label: string }[] = [
    { value: "30d", label: c.last30 },
    { value: "thisYear", label: String(currentYear) },
    { value: "lastYear", label: String(currentYear - 1) },
    { value: "older", label: c.older },
  ];

  const filteredOrders = useMemo(() => {
    if (!currentOrders) return [];
    const text = query.trim().toLowerCase();
    return currentOrders.filter((order) => {
      if (text) {
        const haystack = [String(order.orderNumber), ...order.items.map((item) => item.productName)]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(text)) return false;
      }
      if (statusFilters.length > 0 && !statusFilters.includes(order.status)) return false;
      if (timeFilters.length > 0) {
        const created = new Date(order.createdAt);
        const time = created.getTime();
        const year = created.getFullYear();
        const matches = timeFilters.some((filter) => {
          if (filter === "30d") return nowMs - time <= 30 * 24 * 60 * 60 * 1000;
          if (filter === "thisYear") return year === currentYear;
          if (filter === "lastYear") return year === currentYear - 1;
          return year < currentYear - 1;
        });
        if (!matches) return false;
      }
      return true;
    });
  }, [currentOrders, query, statusFilters, timeFilters, nowMs, currentYear]);

  const hasFilters = statusFilters.length > 0 || timeFilters.length > 0;

  function paymentMethodLabel(paymentMethod: string) {
    return paymentMethod === "cod" ? t.orders.paymentMethod.cod : t.orders.paymentMethod.online;
  }

  const breadcrumb = (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-[#766b7d]">
      <Link href="/" className="transition hover:text-[#712a82]">{c.home}</Link>
      <ChevronRight size={12} aria-hidden="true" />
      <Link href="/profile" className="transition hover:text-[#712a82]">{c.myAccount}</Link>
      <ChevronRight size={12} aria-hidden="true" />
      <span className="font-semibold text-[#51465a]">{t.orders.myOrders}</span>
    </nav>
  );

  const stateCard = (children: React.ReactNode) => (
    <section className="mx-auto min-h-[65vh] w-full max-w-[1320px] px-5 py-8 sm:px-8 sm:py-12" aria-labelledby="orders-title">
      {breadcrumb}
      <div className="rounded-sm border border-[#e9e1ef] bg-white p-6 shadow-[0_2px_8px_rgba(58,20,98,0.06)] sm:p-10">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#f4eff7] text-[#712a82]">
            <Package size={22} />
          </span>
          <div>
            <h5 id="orders-title" className="serif text-3xl sm:text-4xl">{t.orders.heading}</h5>
            <p className="mt-2 text-sm leading-6 text-[#766b7d]">{t.orders.description}</p>
          </div>
        </div>
        {children}
      </div>
    </section>
  );

  if (loading) {
    return stateCard(<p className="mt-8 text-sm text-[#766b7d]" role="status">{t.orders.loading}</p>);
  }

  if (!signedInPhone) {
    return stateCard(
      <div className="mt-8 rounded-lg bg-[#f9f6fb] p-5">
        <p className="text-sm text-[#51465a]">{t.orders.signInPrompt}</p>
        <button
          type="button"
          onClick={() => setAccountOpen(true)}
          className="btn-shine mt-5 rounded-full bg-[#712a82] px-6 py-3 text-xs font-extrabold text-white transition hover:bg-[#54205c]"
        >
          {t.orders.signIn}
        </button>
      </div>,
    );
  }

  if (loadError) {
    return stateCard(
      <div className="mt-8 rounded-lg bg-[#fbefeb] p-5">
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
      </div>,
    );
  }

  if (currentOrders?.length === 0) {
    return stateCard(
      <div className="mt-8 rounded-lg bg-[#f9f6fb] p-5">
        <p className="text-sm text-[#51465a]">{t.orders.empty}</p>
        <Link
          href="/products"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#712a82] px-5 py-3 text-xs font-extrabold text-white transition hover:bg-[#54205c]"
        >
          <ShoppingBag size={14} /> {t.orders.browseProducts}
        </Link>
      </div>,
    );
  }

  return (
    <section className="mx-auto min-h-[65vh] w-full max-w-[1320px] px-5 py-8 sm:px-8 sm:py-12" aria-labelledby="orders-title">
      {breadcrumb}
      <h1 id="orders-title" className="sr-only">{t.orders.heading}</h1>

      <div className="grid items-start gap-5 lg:grid-cols-[260px_1fr]">
        {/* Filters */}
        <aside className="rounded-sm border border-[#e9e1ef] bg-white shadow-[0_2px_8px_rgba(58,20,98,0.06)]" aria-label={c.filters}>
          <div className="flex items-center justify-between border-b border-[#e9e1ef] px-4 py-3.5">
            <h2 className="text-lg font-bold text-[#35153b]">{c.filters}</h2>
            {hasFilters && (
              <button
                type="button"
                onClick={() => { setStatusFilters([]); setTimeFilters([]); }}
                className="text-xs font-bold text-[#712a82] transition hover:text-[#54205c]"
              >
                {c.clearAll}
              </button>
            )}
          </div>

          <fieldset className="border-b border-[#e9e1ef] px-4 py-4">
            <legend className="float-left mb-3 w-full text-xs font-extrabold tracking-wide text-[#35153b]">{c.orderStatus}</legend>
            <div className="clear-both grid gap-3">
              {statusOptions.map((status) => (
                <label key={status} className="flex cursor-pointer items-center gap-3 text-sm text-[#51465a]">
                  <input
                    type="checkbox"
                    checked={statusFilters.includes(status)}
                    onChange={() => setStatusFilters((list) => toggle(list, status))}
                    className="h-4 w-4 accent-[#712a82]"
                  />
                  {t.orders.status[status]}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="px-4 py-4">
            <legend className="float-left mb-3 w-full text-xs font-extrabold tracking-wide text-[#35153b]">{c.orderTime}</legend>
            <div className="clear-both grid gap-3">
              {timeOptions.map((option) => (
                <label key={option.value} className="flex cursor-pointer items-center gap-3 text-sm text-[#51465a]">
                  <input
                    type="checkbox"
                    checked={timeFilters.includes(option.value)}
                    onChange={() => setTimeFilters((list) => toggle(list, option.value))}
                    className="h-4 w-4 accent-[#712a82]"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
        </aside>

        {/* Orders */}
        <div className="grid min-w-0 gap-3">
          <form
            role="search"
            onSubmit={(event) => event.preventDefault()}
            className="flex overflow-hidden rounded-sm border border-[#e9e1ef] bg-white shadow-[0_2px_8px_rgba(58,20,98,0.06)]"
          >
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={c.searchPlaceholder}
              aria-label={c.searchPlaceholder}
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-[#35153b] outline-none placeholder:text-[#8a8190]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#712a82] px-5 text-xs font-extrabold text-white transition hover:bg-[#54205c] sm:px-7"
            >
              <Search size={15} /> <span className="hidden sm:inline">{c.searchButton}</span>
            </button>
          </form>

          {filteredOrders.length === 0 ? (
            <p className="rounded-sm border border-[#e9e1ef] bg-white p-6 text-sm text-[#766b7d]" role="status">{c.noMatches}</p>
          ) : (
            filteredOrders.map((order) => {
              const firstItem = order.items[0];
              const extra = order.items.length - 1;
              return (
                <details key={order.id} className="group overflow-hidden rounded-sm border border-[#e9e1ef] bg-white shadow-[0_2px_8px_rgba(58,20,98,0.06)]">
                  <summary className="grid cursor-pointer list-none grid-cols-[72px_1fr] items-center gap-x-4 gap-y-3 p-4 outline-none transition hover:bg-[#f9f6fb] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#712a82] sm:grid-cols-[96px_1fr_110px_minmax(0,1.1fr)] sm:p-5">
                    {/* Thumbnail */}
                    <div className="relative grid h-[72px] w-[72px] place-items-center rounded-sm bg-[#f4eff7] text-[#712a82] sm:h-[84px] sm:w-[84px]">
                      <Package size={30} strokeWidth={1.5} />
                      {extra > 0 && (
                        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm border border-[#e9e1ef] bg-white px-2 py-0.5 text-[10px] font-bold text-[#35153b] shadow-sm">
                          {extra} {c.moreItems}
                        </span>
                      )}
                    </div>

                    {/* Name */}
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-semibold text-[#35153b]">
                        {firstItem ? firstItem.productName : `${t.orders.orderNumber} #${order.orderNumber}`}
                        {extra > 0 && <span className="font-normal text-[#766b7d]"> + {extra}</span>}
                      </h2>
                      <p className="mt-1 text-xs text-[#766b7d]">
                        {t.orders.orderNumber} #{order.orderNumber} · {order.items.length} {order.items.length === 1 ? c.item : c.items}
                      </p>
                      <p className="mt-1 text-[11px] text-[#8a8190]">
                        {t.orders.paymentStatus[order.paymentStatus]}
                      </p>
                    </div>

                    {/* Price */}
                    <p className="col-start-2 text-sm font-bold text-[#35153b] sm:col-start-auto">{formatPrice(order.total)}</p>

                    {/* Status */}
                    <div className="col-start-2 flex items-start justify-between gap-3 sm:col-start-auto">
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-sm font-bold text-[#35153b]">
                          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusDotClass(String(order.status))}`} aria-hidden="true" />
                          {t.orders.status[order.status]}
                        </p>
                        <p className="mt-1 text-[11px] text-[#766b7d]">
                          {t.orders.placedAt}: {formatOrderDate(order.createdAt, language)}
                        </p>
                      </div>
                      <ChevronDown size={18} className="mt-0.5 shrink-0 text-[#712a82] transition-transform group-open:rotate-180" aria-hidden="true" />
                    </div>
                  </summary>

                  <div className="grid gap-5 border-t border-[#e9e1ef] p-4 sm:p-5">
                    <div>
                      <h3 className="mb-3 text-[11px] font-extrabold tracking-wide text-[#766b7d]">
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
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}