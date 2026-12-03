"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Product } from "@/lib/catalog";
import {
  getStoredLanguage,
  mergeCopy,
  storeLanguage,
  subscribeToLanguage,
  translations,
  type Language,
  type SiteTranslation,
} from "./i18n";
import { api, Promotion, useApi } from "@/lib/storefront-api";

export type Bag = Record<string, number>;

export const CUSTOMER_SIGNED_IN_EVENT = "moodfood-customer-signed-in";
export const CUSTOMER_SIGN_IN_CANCELLED_EVENT = "moodfood-customer-sign-in-cancelled";
export const CUSTOMER_SIGNED_OUT_EVENT = "moodfood-customer-signed-out";

type StorefrontContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: SiteTranslation;
  /** Active products loaded from /api/products. */
  catalog: Product[];
  categories: string[];
  catalogLoading: boolean;
  catalogError: boolean;
  productSearchResults: Product[] | null;
  setProductSearchResults: (products: Product[] | null) => void;
  promotion: Promotion | null;
  bag: Bag;
  bagItems: Product[];
  bagCount: number;
  bagGrams: number;
  bagTotal: number;
  updateBag: (productId: string, change: number) => void;
  flyToBag: (source: HTMLElement) => void;
  bagButtonRef: React.RefObject<HTMLButtonElement | null>;
  bagRing: number;
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  detailProduct: Product | null;
  setDetailProduct: (product: Product | null) => void;
  accountOpen: boolean;
  setAccountOpen: (open: boolean) => void;
  signedInPhone: string | null;
  setSignedInPhone: (phone: string | null) => void;
  sessionLoading: boolean;
};

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function useStorefront() {
  const value = useContext(StorefrontContext);
  if (!value) throw new Error("useStorefront must be used inside <StorefrontProvider>");
  return value;
}

export function StorefrontProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(subscribeToLanguage, getStoredLanguage, (): Language => "en");

  // Database content, loaded through the API routes
  const productsState = useApi("products", api.products);
  const promotionsState = useApi("promotions", api.promotions);
  const contentState = useApi("site-content", api.siteContent);
  const customerSessionState = useApi("customer-session", api.customerSession);

  // Explicit annotations keep everything below strictly typed,
  // even if useApi still returns `any` for its data.
  const apiProducts = productsState.data as { products: Product[]; categories: string[] } | null;
  const apiPromotions = promotionsState.data as Promotion[] | undefined;
  const apiContent = contentState.data as Partial<Record<string, Partial<SiteTranslation>>> | undefined;

  const catalog = apiProducts?.products ?? [];
  const categories = apiProducts?.categories ?? [];
  const promotion: Promotion | null = apiPromotions?.[0] ?? null;

  const [bag, setBag] = useState<Bag>({});
  const [bagOpen, setBagOpen] = useState(false);
  const [bagRing, setBagRing] = useState(0);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [productSearchResults, setProductSearchResults] = useState<Product[] | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [signedInPhoneState, setSignedInPhone] = useState<string | null>(null);
  const [hasSessionOverride, setHasSessionOverride] = useState(false);
  const signedInPhone = hasSessionOverride
    ? signedInPhoneState
    : customerSessionState.data?.phone ?? null;
  const bagButtonRef = useRef<HTMLButtonElement | null>(null);

  const t = useMemo(
    () => mergeCopy(translations[language], apiContent?.[language]),
    [language, apiContent],
  );

  useEffect(() => {
    document.documentElement.lang = String(language);
    document.title = t.documentTitle;
    const setMeta = (selector: string, value: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.content = value;
    };
    setMeta('meta[name="description"]', t.documentDescription);
    setMeta('meta[property="og:title"]', t.documentTitle);
    setMeta('meta[property="og:description"]', t.documentDescription);
  }, [language, t.documentDescription, t.documentTitle]);

  // Uses the live catalog so products added in the admin work in the bag
  const bagItems: Product[] = catalog.filter((product: Product) => bag[product.id]);
  const bagCount: number = Object.values(bag).reduce((sum: number, quantity: number) => sum + quantity, 0);
  const bagGrams: number = bagItems.reduce(
    (sum: number, product: Product) => sum + bag[product.id] * product.weightGrams,
    0,
  );
  const bagTotal: number = bagItems.reduce(
    (sum: number, product: Product) => sum + bag[product.id] * product.price,
    0,
  );

  function updateBag(productId: string, change: number) {
    setBag((current) => {
      const quantity = Math.max(0, (current[productId] || 0) + change);
      const next = { ...current };
      if (quantity === 0) delete next[productId];
      else next[productId] = quantity;
      return next;
    });
  }

  function updateSignedInPhone(phone: string | null) {
    setHasSessionOverride(true);
    setSignedInPhone(phone);
  }

  /** Flies a gold dot from the clicked button to the bag icon, then rings the bag. */
  function flyToBag(source: HTMLElement) {
    const target = bagButtonRef.current;
    if (!target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setBagRing((n) => n + 1);
      return;
    }
    const s = source.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    const dx = tr.left + tr.width / 2 - (s.left + s.width / 2);
    const dy = tr.top + tr.height / 2 - (s.top + s.height / 2);
    const dot = document.createElement("span");
    dot.className = "fly-dot";
    dot.style.left = `${s.left + s.width / 2 - 9}px`;
    dot.style.top = `${s.top + s.height / 2 - 9}px`;
    document.body.appendChild(dot);
    const anim = dot.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 90}px) scale(0.85)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0.4 },
      ],
      { duration: 800, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
    );
    anim.onfinish = () => {
      dot.remove();
      setBagRing((n) => n + 1);
    };
  }

  const value: StorefrontContextValue = {
    language,
    setLanguage: storeLanguage,
    t,
    catalog,
    categories,
    catalogLoading: productsState.loading,
    catalogError: productsState.error,
    productSearchResults,
    setProductSearchResults,
    promotion,
    bag,
    bagItems,
    bagCount,
    bagGrams,
    bagTotal,
    updateBag,
    flyToBag,
    bagButtonRef,
    bagRing,
    bagOpen,
    setBagOpen,
    detailProduct,
    setDetailProduct,
    accountOpen,
    setAccountOpen,
    signedInPhone,
    setSignedInPhone: updateSignedInPhone,
    sessionLoading: customerSessionState.loading,
  };

  return <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>;
}