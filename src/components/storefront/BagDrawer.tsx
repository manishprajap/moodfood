"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { advanceOrderHours, formatPrice, minimumOrderGrams } from "@/lib/catalog";
import {
  api,
  type CustomerAddress,
  type CustomerAddressInput,
  type WhatsAppNotificationStatus,
} from "@/lib/storefront-api";
import { CustomerAddressForm } from "./CustomerAddressForm";
import {
  CUSTOMER_SIGNED_IN_EVENT,
  CUSTOMER_SIGNED_OUT_EVENT,
  CUSTOMER_SIGN_IN_CANCELLED_EVENT,
  useStorefront,
} from "./context";
import { localizeProduct, localizeServerMessage } from "./i18n";
import { d, minimumDeliveryDateTimeLocal } from "./utils";

const input =
  "rounded-lg border border-[#e9e1ef] bg-white px-3 py-2.5 text-xs outline-none transition focus:border-[#712a82] focus:shadow-[0_0_0_3px_rgba(113,42,130,0.12)]";

const errorBox =
  "anim-shake rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-bold leading-4 text-red-600";

// A paid but unverified order must survive leaving the page.
const PENDING_PAYMENT_KEY = "pendingRazorpayPayment";

type RazorpaySuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type PendingPayment = {
  orderNumber: string;
  response: RazorpaySuccess;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; contact: string };
  theme: { color: string };
  handler: (response: RazorpaySuccess) => void;
  modal: { ondismiss: () => void };
};

type RazorpayInstance = {
  open: () => void;
  on: (event: "payment.failed", handler: (response: { error?: { description?: string } }) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => (window.Razorpay ? resolve() : reject(new Error("payment-failed")));
    script.onerror = () => reject(new Error("payment-failed"));
    document.body.appendChild(script);
  });
}

function openRazorpayCheckout(
  options: Omit<RazorpayOptions, "handler" | "modal">,
): Promise<RazorpaySuccess> {
  return new Promise((resolve, reject) => {
    if (!window.Razorpay) {
      reject(new Error("payment-failed"));
      return;
    }

    let settled = false;
    const finish = (callback: () => void) => {
      if (settled) return;
      settled = true;
      callback();
    };
    const checkout = new window.Razorpay({
      ...options,
      modal: {
        ondismiss: () => finish(() => reject(new Error("payment-cancelled"))),
      },
      handler: (response) => finish(() => resolve(response)),
    });
    checkout.on("payment.failed", () => finish(() => reject(new Error("payment-failed"))));
    checkout.open();
  });
}

export function BagPage() {
  const {
    t, language, bag, bagItems, bagGrams, bagTotal, updateBag,
    bagLoading, bagPersistenceError, retryBagPersistence,
    signedInPhone, sessionLoading, setAccountOpen,
  } = useStorefront();
  const router = useRouter();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "razorpay">("cod");
  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(null);
  const [placedOrderNumber, setPlacedOrderNumber] = useState<string | null>(null);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [addingAddress, setAddingAddress] = useState(false);
  const checkoutAfterLogin = useRef(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveryAt, setDeliveryAt] = useState("");
  const [note, setNote] = useState("");
  const [whatsappUpdatesOptIn, setWhatsappUpdatesOptIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [whatsappNotice, setWhatsappNotice] = useState(false);

  // Count distinct products, not total quantity.
  const itemCount = bagItems.length;

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(PENDING_PAYMENT_KEY);
      if (!saved) return;
      setPendingPayment(JSON.parse(saved) as PendingPayment);
      setPaymentMethod("razorpay");
      setDeliveryAt(minimumDeliveryDateTimeLocal());
      setAddressesLoading(true);
      setCheckoutOpen(true);
    } catch {
      // Storage unavailable or unreadable: nothing to restore.
    }
  }, []);

  useEffect(() => {
    const resumeCheckout = () => {
      if (!checkoutAfterLogin.current) return;
      checkoutAfterLogin.current = false;
      setDeliveryAt((current) => current || minimumDeliveryDateTimeLocal());
      setAddressesLoading(true);
      setCheckoutOpen(true);
      setError("");
    };
    const cancelCheckout = () => {
      checkoutAfterLogin.current = false;
    };
    const resetCustomerDetails = () => {
      setName("");
      setPhone("");
      setWhatsappUpdatesOptIn(false);
      setAddresses([]);
      setSelectedAddressId(null);
      setAddressesLoading(false);
      setAddingAddress(false);
    };

    window.addEventListener(CUSTOMER_SIGNED_IN_EVENT, resumeCheckout);
    window.addEventListener(CUSTOMER_SIGN_IN_CANCELLED_EVENT, cancelCheckout);
    window.addEventListener(CUSTOMER_SIGNED_OUT_EVENT, resetCustomerDetails);
    return () => {
      window.removeEventListener(CUSTOMER_SIGNED_IN_EVENT, resumeCheckout);
      window.removeEventListener(CUSTOMER_SIGN_IN_CANCELLED_EVENT, cancelCheckout);
      window.removeEventListener(CUSTOMER_SIGNED_OUT_EVENT, resetCustomerDetails);
    };
  }, []);

  useEffect(() => {
    if (!signedInPhone || !checkoutOpen) return;

    const controller = new AbortController();
    const profileRequest = api.customerProfile(controller.signal)
      .then(({ profile }) => {
        setName((current) => current || profile.name);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(t.checkout.profileLoadError);
      });
    const addressesRequest = api.customerAddresses(controller.signal)
      .then(({ addresses: savedAddresses }) => {
        setAddresses(savedAddresses);
        setSelectedAddressId((current) =>
          current && savedAddresses.some((address) => address.id === current)
            ? current
            : savedAddresses.find((address) => address.isDefault)?.id ?? savedAddresses[0]?.id ?? null,
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(t.profile.addressesLoadError);
      });
    Promise.all([profileRequest, addressesRequest]).finally(() => {
      if (!controller.signal.aborted) setAddressesLoading(false);
    });

    return () => controller.abort();
  }, [checkoutOpen, signedInPhone, t.checkout.profileLoadError, t.profile.addressesLoadError]);

  const minimumReached = bagGrams >= minimumOrderGrams;

  function rememberPendingPayment(pending: PendingPayment | null) {
    setPendingPayment(pending);
    try {
      if (pending) window.sessionStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify(pending));
      else window.sessionStorage.removeItem(PENDING_PAYMENT_KEY);
    } catch {
      // Storage unavailable: keep it in memory only.
    }
  }

  function startCheckout() {
    if (!minimumReached) return;
    setError("");
    if (!signedInPhone) {
      checkoutAfterLogin.current = true;
      setAccountOpen(true);
      setError(t.checkout.loginRequired);
      return;
    }
    setAddressesLoading(true);
    setDeliveryAt((current) => current || minimumDeliveryDateTimeLocal());
    setCheckoutOpen(true);
  }

  function completeOrder(
    orderNumber: string,
    whatsappStatus?: WhatsAppNotificationStatus,
    invoiceStatus?: WhatsAppNotificationStatus,
  ) {
    setPlacedOrderNumber(orderNumber);
    rememberPendingPayment(null);
    setCheckoutOpen(false);
    setError("");
    setWhatsappUpdatesOptIn(false);
    setWhatsappNotice(
      Boolean(
        whatsappUpdatesOptIn &&
        [whatsappStatus, invoiceStatus].some(
          (status) => status !== undefined && status !== "sent" && status !== "not_opted_in",
        ),
      ),
    );
    for (const product of bagItems) updateBag(product.id, -bag[product.id]);
    window.scrollTo({ top: 0 });
  }

  async function verifyPayment(pending: PendingPayment) {
    const result = await api.verifyRazorpayPayment({
      orderNumber: pending.orderNumber,
      ...pending.response,
    });
    if (!result.ok || !result.data.verified) {
      setError(result.data.error ? localizeServerMessage(result.data.error, language) : t.checkout.paymentFailed);
      return false;
    }
    completeOrder(
      pending.orderNumber,
      result.data.whatsappNotification?.status,
      result.data.whatsappInvoice?.status,
    );
    return true;
  }

  async function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!signedInPhone) {
      checkoutAfterLogin.current = true;
      setAccountOpen(true);
      setError(t.checkout.loginRequired);
      return;
    }
    if (!selectedAddressId) {
      setAddingAddress(true);
      setError(t.checkout.noSavedAddresses);
      return;
    }

    setSubmitting(true);
    try {
      if (pendingPayment) {
        await verifyPayment(pendingPayment);
        return;
      }

      const { ok, data } = await api.createOrder({
        customerName: name,
        phone: signedInPhone || phone,
        deliveryAddressId: selectedAddressId,
        requestedDeliveryAt: new Date(deliveryAt).toISOString(),
        customerNote: note,
        whatsappUpdatesOptIn,
        paymentMethod,
        items: bagItems.map((product) => ({ productId: product.id, quantity: bag[product.id] })),
      });
      if (!ok || !data.orderNumber) {
        if (ok === false && data.error?.toLowerCase().includes("sign in")) {
          checkoutAfterLogin.current = true;
          setAccountOpen(true);
        }
        setError(data.error ? localizeServerMessage(data.error, language) : t.checkout.error);
        return;
      }

      if (paymentMethod === "razorpay") {
        if (!data.razorpay) {
          setError(t.checkout.paymentFailed);
          return;
        }
        await loadRazorpay();
        const payment = await openRazorpayCheckout({
          key: data.razorpay.keyId,
          amount: data.razorpay.amount,
          currency: data.razorpay.currency,
          name: "Mood Food",
          description: `Order ${data.orderNumber}`,
          order_id: data.razorpay.orderId,
          prefill: { name, contact: signedInPhone || phone },
          theme: { color: "#712a82" },
        });
        const pending = { orderNumber: data.orderNumber, response: payment };
        rememberPendingPayment(pending);
        await verifyPayment(pending);
        return;
      }

      completeOrder(data.orderNumber);
    } catch {
      setError(t.checkout.paymentFailed);
    } finally {
      setSubmitting(false);
    }
  }

  async function saveCheckoutAddress(address: CustomerAddressInput) {
    setSubmitting(true);
    setError("");
    try {
      const result = await api.createCustomerAddress(address);
      if (!result.ok || !result.data.address) {
        setError(result.data.error ?? t.profile.addressSaveError);
        return;
      }
      const savedAddress = result.data.address;
      setAddresses((current) => [...current, savedAddress]);
      setSelectedAddressId(savedAddress.id);
      setAddingAddress(false);
    } catch {
      setError(t.profile.addressSaveError);
    } finally {
      setSubmitting(false);
    }
  }

  const showSummary = bagItems.length > 0 && !placedOrderNumber;

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-5 py-8 sm:px-7" aria-label={t.aria.shoppingBag}>
      {bagPersistenceError && (
        <div role="alert" className={`${errorBox} mb-4 flex items-center justify-between gap-3`}>
          <span>{bagPersistenceError}</span>
          <button type="button" onClick={() => void retryBagPersistence()} className="shrink-0 underline underline-offset-2">
            Retry
          </button>
        </div>
      )}
      <header className="flex items-center gap-4 border-b border-[#e9e1ef] pb-5">
        <button type="button" onClick={() => router.push("/")} aria-label={t.checkout.continueShopping} className="grid h-9 w-9 place-items-center rounded-full border border-[#e9e1ef] transition hover:bg-[#f5f0f8]">
          <ArrowLeft size={17} />
        </button>
        <div>
          <h1 className="serif" style={{ fontSize: "clamp(1.75rem, 3vw, 2.25rem)", lineHeight: 1.05 }}>{t.bag.title}</h1>
          <p className="mt-1 text-[11px] text-[#766b7d]">{itemCount} {itemCount === 1 ? t.bag.item : t.bag.items}</p>
        </div>
      </header>

      <div className={showSummary ? "grid items-start gap-8 py-6 lg:grid-cols-[1fr_420px]" : "py-6"}>
        <section>
          {placedOrderNumber ? (
            <div className="grid justify-items-center py-16 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-[#eef5e9] text-[#637544]"><Check size={26} /></span>
              <h2 className="serif mt-5 text-2xl">{t.checkout.orderPlaced}</h2>
              <p className="mt-2 text-sm text-[#766b7d]">
                {t.checkout.orderPlacedMessage.replace("{orderNumber}", placedOrderNumber)}
              </p>
              {whatsappNotice && (
                <p className="mt-3 text-xs font-bold text-red-600" role="status">{t.checkout.whatsappUnavailable}</p>
              )}
              <button type="button" onClick={() => router.push("/")} className="btn-shine mt-6 rounded-full bg-[#712a82] px-5 py-3 text-xs font-bold text-white">
                {t.checkout.continueShopping}
              </button>
            </div>
          ) : bagLoading ? (
            <p role="status" className="py-16 text-center text-sm text-[#766b7d]">Loading your saved bag…</p>
          ) : bagItems.length === 0 ? (
            <div className="grid justify-items-center py-16 text-center">
              <span className="anim-float grid h-16 w-16 place-items-center rounded-full bg-[#f4eff7] text-[#712a82]"><ShoppingBag size={24} /></span>
              <p className="serif mt-5 text-2xl">{t.bag.emptyTitle}</p>
              <p className="mt-2 text-xs text-[#766b7d]">{t.bag.emptyDescription}</p>
              <button type="button" onClick={() => router.push("/")} className="btn-shine mt-6 rounded-full bg-[#712a82] px-5 py-3 text-xs font-bold text-white transition hover:-translate-y-0.5 active:scale-95">{t.bag.exploreMenu}</button>
            </div>
          ) : (
            <div className="divide-y divide-[#e9e1ef]">
              {bagItems.map((product, i) => {
                const display = localizeProduct(product, language);
                return (
                  <div className="anim-fade-up flex items-center gap-3 py-4" style={d(i * 60)} key={product.id}>
                    <div className="food-photo h-[66px] w-[66px] shrink-0 rounded-xl bg-[#f2eaf5]" style={{ backgroundImage: `url('${product.image}')` }} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{display.name}</p>
                      <p className="mt-1 text-[10px] text-[#766b7d]">{product.pack} · {formatPrice(product.price)}</p>
                      <div className="mt-2 flex w-fit items-center gap-3 rounded-full border border-[#e9e1ef] px-2 py-1">
                        <button type="button" disabled={Boolean(pendingPayment)} className="transition active:scale-75" onClick={() => updateBag(product.id, -1)} aria-label={`${t.menu.removeOne} ${display.name}`}><Minus size={12} /></button>
                        <span key={bag[product.id]} className="anim-bump text-[11px] font-bold">{bag[product.id]}</span>
                        <button type="button" disabled={Boolean(pendingPayment)} className="transition active:scale-75" onClick={() => updateBag(product.id, 1)} aria-label={`${t.menu.addOne} ${display.name}`}><Plus size={12} /></button>
                      </div>
                    </div>
                    <span className="text-xs font-bold">{formatPrice(product.price * bag[product.id])}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {showSummary && (
          <aside className="rounded-2xl border border-[#e9e1ef] bg-white p-5 lg:sticky lg:top-6">
            <div className="mb-3 flex justify-between text-sm">
              <span className="text-[#766b7d]">{t.bag.subtotal}</span>
              <span key={bagTotal} className="anim-bump font-bold">{formatPrice(bagTotal)}</span>
            </div>
            <p className={`mb-4 flex items-center gap-2 ${minimumReached ? "text-[11px] text-[#637544]" : "text-xs font-bold text-red-600"}`}>
              {minimumReached ? <Check size={14} className="anim-pop-in" /> : <ArrowLeft size={14} />}
              {minimumReached
                ? t.bag.minimumReached
                : t.bag.moreToMinimum.replace("{kg}", ((minimumOrderGrams - bagGrams) / 1000).toFixed(1))}
            </p>

            {checkoutOpen ? addingAddress ? (
              <div className="anim-fade-up grid gap-3">
                <p className="mb-1 text-xs font-bold">{t.checkout.addAddress}</p>
                <CustomerAddressForm
                  onSave={saveCheckoutAddress}
                  onCancel={() => { setAddingAddress(false); setError(""); }}
                  saving={submitting}
                />
                {error && <p role="alert" className={errorBox}>{error}</p>}
              </div>
            ) : (
              <form onSubmit={placeOrder} className="anim-fade-up grid gap-3">
                <p className="mb-1 text-xs font-bold">{t.checkout.deliveryPrompt}</p>
                <label className="grid gap-1.5 text-[10px] font-bold text-[#51465a]">{t.checkout.name}
                  <input autoComplete="name" required minLength={2} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className={input} placeholder={t.checkout.namePlaceholder} />
                </label>
                <label className="grid gap-1.5 text-[10px] font-bold text-[#51465a]">{t.checkout.mobile}
                  <div className="flex overflow-hidden rounded-lg border border-[#e9e1ef] bg-white transition focus-within:border-[#712a82] focus-within:shadow-[0_0_0_3px_rgba(113,42,130,0.12)]">
                    <span className="grid place-items-center border-r border-[#e9e1ef] px-2.5 text-[10px] text-[#766b7d]">+91</span>
                    <input type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} required readOnly={Boolean(signedInPhone)} value={signedInPhone || phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} className="min-w-0 flex-1 px-3 py-2.5 text-xs outline-none read-only:text-[#766b7d]" placeholder={t.checkout.mobilePlaceholder} />
                  </div>
                </label>
                <fieldset className="grid gap-2">
                  <legend className="mb-1 text-[10px] font-bold text-[#51465a]">{t.checkout.savedAddresses}</legend>
                  {addressesLoading ? (
                    <p className="rounded-lg bg-[#f9f6fb] px-3 py-2.5 text-[10px] text-[#766b7d]">{t.checkout.addressesLoading}</p>
                  ) : addresses.length === 0 ? (
                    <p className="rounded-lg bg-red-50 px-3 py-2.5 text-xs font-bold text-red-600">{t.checkout.noSavedAddresses}</p>
                  ) : addresses.map((address) => (
                    <label key={address.id} className="flex cursor-pointer items-start gap-2 rounded-lg border border-[#e9e1ef] px-3 py-2.5 text-[10px] text-[#51465a]">
                      <input
                        type="radio"
                        name="deliveryAddress"
                        value={address.id}
                        checked={selectedAddressId === address.id}
                        onChange={() => setSelectedAddressId(address.id)}
                        required
                      />
                      <span className="grid gap-1">
                        <span className="font-bold">{address.label}{address.isDefault ? ` · ${t.profile.defaultAddress}` : ""}</span>
                        <span className="leading-4 text-[#766b7d]">{address.formattedAddress}</span>
                      </span>
                    </label>
                  ))}
                  <button
                    type="button"
                    disabled={addressesLoading}
                    onClick={() => { setAddingAddress(true); setError(""); }}
                    className="w-fit rounded-full border border-[#712a82] px-4 py-2 text-[10px] font-bold text-[#712a82] transition hover:bg-[#f4eff7]"
                  >
                    {t.checkout.addAddress}
                  </button>
                </fieldset>
                <label className="grid gap-1.5 text-[10px] font-bold text-[#51465a]">{t.checkout.deliveryTime}
                  <input type="datetime-local" required min={minimumDeliveryDateTimeLocal()} value={deliveryAt} onChange={(e) => setDeliveryAt(e.target.value)} className={input} />
                </label>
                <label className="grid gap-1.5 text-[10px] font-bold text-[#51465a]">{t.checkout.anythingElse} <span className="font-normal text-[#766b7d]">{t.checkout.optional}</span>
                  <input maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} className={input} placeholder={t.checkout.notePlaceholder} />
                </label>
                <label className="flex cursor-pointer items-start gap-2 rounded-lg bg-[#f9f6fb] px-3 py-2.5 text-[10px] leading-4 text-[#51465a]">
                  <input
                    type="checkbox"
                    checked={whatsappUpdatesOptIn}
                    onChange={(event) => setWhatsappUpdatesOptIn(event.target.checked)}
                    className="mt-0.5 accent-[#712a82]"
                  />
                  <span>{t.checkout.whatsappUpdates}</span>
                </label>
                <fieldset className="grid gap-2">
                  <legend className="mb-1 text-[10px] font-bold text-[#51465a]">{t.checkout.paymentMethod}</legend>
                  {([
                    ["cod", t.checkout.cashOnDelivery],
                    ["razorpay", t.checkout.onlinePayment],
                  ] as const).map(([method, label]) => (
                    <label key={method} className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#e9e1ef] px-3 py-2.5 text-xs text-[#51465a]">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method}
                        checked={paymentMethod === method}
                        disabled={Boolean(pendingPayment)}
                        onChange={() => setPaymentMethod(method)}
                      />
                      {label}
                    </label>
                  ))}
                </fieldset>
                {error && <p role="alert" className={errorBox}>{error}</p>}
                <button type="submit" disabled={submitting} className="btn-shine mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-[#712a82] py-3.5 text-xs font-extrabold text-white transition hover:bg-[#54205c] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60">
                  {submitting
                    ? pendingPayment ? t.checkout.paymentVerificationProcessing
                      : paymentMethod === "razorpay" ? t.checkout.paymentProcessing : t.checkout.saving
                    : pendingPayment ? t.checkout.retryPaymentVerification
                    : paymentMethod === "razorpay" ? t.checkout.payNow : t.checkout.placeOrder}
                  {!submitting && <ArrowRight size={15} />}
                </button>
                <p className="text-center text-[10px] leading-4 text-[#766b7d]">{t.checkout.confirmation}</p>
              </form>
            ) : (
              <>
                {error && <p role="alert" className={`mb-3 ${errorBox}`}>{error}</p>}
                <button type="button" onClick={startCheckout} disabled={!minimumReached || sessionLoading} className={`btn-shine flex w-full items-center justify-center gap-2 rounded-full bg-[#712a82] py-3.5 text-xs font-extrabold text-white transition hover:bg-[#54205c] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#b9a7c2] ${minimumReached ? "anim-glow" : ""}`}>
                  {sessionLoading ? t.checkout.sessionChecking : t.checkout.addDeliveryDetails} <ArrowRight size={15} />
                </button>
                <p className="mt-3 text-center text-xs font-bold leading-4 text-red-600">{t.checkout.advanceNotice.replace("{hours}", String(advanceOrderHours))}</p>
              </>
            )}
          </aside>
        )}
      </div>
    </main>
  );
}