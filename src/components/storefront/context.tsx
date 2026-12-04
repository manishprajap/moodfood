"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Product } from "@/lib/catalog";
import {
  getStoredLanguage,
  mergeCopy,
  storeLanguage,
  subscribeToLanguage,
  localizeProductText,
  translations,
  type Language,
  type SiteTranslation,
} from "./i18n";
import { api, useApi } from "@/lib/storefront-api";
import type { Promotion, StorefrontCategory } from "@/lib/storefront-api";

export type Bag = Record<string, number>;

export const CUSTOMER_SIGNED_IN_EVENT = "moodfood-customer-signed-in";
export const CUSTOMER_SIGN_IN_CANCELLED_EVENT = "moodfood-customer-sign-in-cancelled";
export const CUSTOMER_SIGNED_OUT_EVENT = "moodfood-customer-signed-out";
export const CUSTOMER_REGISTRATION_COMPLETE_EVENT = "moodfood-customer-registration-complete";

type StorefrontContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: SiteTranslation;
  /** Active products loaded from /api/products. */
  catalog: Product[];
  categories: string[];
  categoryLabels: Record<string, string>;
  catalogLoading: boolean;
  catalogError: boolean;
  productSearchResults: Product[] | null;
  setProductSearchResults: (products: Product[] | null) => void;
  promotion: Promotion | null;
  bag: Bag;
  bagItems: Product[];
  bagCount: number;
  bagLoading: boolean;
  bagPersistenceError: string | null;
  retryBagPersistence: () => Promise<void>;
  bagGrams: number;
  bagTotal: number;
  updateBag: (productId: string, change: number) => void;
  flyToBag: (source: HTMLElement) => void;
  bagButtonRef: React.RefObject<HTMLButtonElement | null>;
  bagRing: number;
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  accountOpen: boolean;
  setAccountOpen: (open: boolean) => void;
  signedInPhone: string | null;
  setSignedInPhone: (phone: string | null) => void;
  /** Ends the customer session and clears the signed-in state. */
  signOut: () => Promise<boolean>;
  sessionLoading: boolean;
};

type BagChange = { productId: string; change: number };
type BagLoadStatus = "loading" | "ready" | "failed";

function applyBagChanges(bag: Bag, changes: BagChange[]): Bag {
  const next = { ...bag };
  for (const { productId, change } of changes) {
    const quantity = Math.max(0, (next[productId] ?? 0) + change);
    if (quantity === 0) delete next[productId];
    else next[productId] = quantity;
  }
  return next;
}

const StorefrontContext = createContext<StorefrontContextValue | null>(null);
const EMPTY_CATEGORIES: StorefrontCategory[] = [];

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
  const apiProducts = productsState.data as { products: Product[]; categories: StorefrontCategory[] } | null;
  const apiPromotions = promotionsState.data as Promotion[] | undefined;
  const apiContent = contentState.data as Partial<Record<string, Partial<SiteTranslation>>> | undefined;

  const catalog = apiProducts?.products ?? [];
  const categoryRecords = apiProducts?.categories ?? EMPTY_CATEGORIES;
  const categories = categoryRecords.map((category) => category.name);
  const categoryLabels = useMemo(
    () =>
      Object.fromEntries(
        categoryRecords.map((category) => [
          category.name,
          language === "hi"
            ? category.translations?.hi?.name?.trim() || localizeProductText(category.name, language)
            : category.name,
        ]),
      ),
    [categoryRecords, language],
  );
  const promotion: Promotion | null = apiPromotions?.[0] ?? null;

  const [bag, setBag] = useState<Bag>({});
  const [bagLoadStatus, setBagLoadStatus] = useState<BagLoadStatus>("loading");
  const [bagPersistenceError, setBagPersistenceError] = useState<string | null>(null);
  const bagLoadStatusRef = useRef<BagLoadStatus>("loading");
  const bagLoadRequestRef = useRef(0);
  const bagLoadStartedRef = useRef(false);
  const pendingBagChangesRef = useRef<BagChange[]>([]);
  const bagWriteQueueRef = useRef<Promise<void>>(Promise.resolve());
  const [bagOpen, setBagOpen] = useState(false);
  const [bagRing, setBagRing] = useState(0);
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

  const loadSavedBag = useCallback(async () => {
    const requestId = ++bagLoadRequestRef.current;
    try {
      const response = await fetch("/api/cart", { credentials: "include", cache: "no-store" });
      const result = (await response.json().catch(() => null)) as { bag?: Bag; error?: string } | null;
      if (!response.ok) {
        throw new Error(result?.error || "Your saved bag could not be loaded.");
      }
      if (!result?.bag || typeof result.bag !== "object" || Array.isArray(result.bag)) {
        throw new Error("The saved bag response was invalid.");
      }
      if (requestId !== bagLoadRequestRef.current) return;

      const restoredBag = applyBagChanges(result.bag, pendingBagChangesRef.current);
      pendingBagChangesRef.current = [];
      bagLoadStatusRef.current = "ready";
      setBag(restoredBag);
      setBagLoadStatus("ready");
      setBagPersistenceError(null);
    } catch (error) {
      if (requestId !== bagLoadRequestRef.current) return;
      bagLoadStatusRef.current = "failed";
      setBagLoadStatus("failed");
      setBagPersistenceError(error instanceof Error ? error.message : "Your saved bag could not be loaded.");
    }
  }, []);

  const saveBagSnapshot = useCallback((snapshot: Bag) => {
    const save = bagWriteQueueRef.current.catch(() => undefined).then(async () => {
      const response = await fetch("/api/cart", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bag: snapshot }),
      });
      const result = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        throw new Error(result?.error || "Your bag could not be saved.");
      }
    });
    bagWriteQueueRef.current = save.then(() => undefined, () => undefined);
    return save;
  }, []);

  useEffect(() => {
    if (bagLoadStartedRef.current) return;
    bagLoadStartedRef.current = true;
    void loadSavedBag();
  }, [loadSavedBag]);

  useEffect(() => {
    if (bagLoadStatus !== "ready") return;
    let active = true;
    void saveBagSnapshot({ ...bag })
      .then(() => {
        if (active) setBagPersistenceError(null);
      })
      .catch((error: unknown) => {
        if (active) {
          setBagPersistenceError(error instanceof Error ? error.message : "Your bag could not be saved.");
        }
      });
    return () => {
      active = false;
    };
  }, [bag, bagLoadStatus, saveBagSnapshot]);

  const retryBagPersistence = useCallback(async () => {
    if (bagLoadStatusRef.current !== "ready") {
      await loadSavedBag();
      return;
    }
    try {
      await saveBagSnapshot({ ...bag });
      setBagPersistenceError(null);
    } catch (error) {
      setBagPersistenceError(error instanceof Error ? error.message : "Your bag could not be saved.");
    }
  }, [bag, loadSavedBag, saveBagSnapshot]);

  // Uses the live catalog so products added in the admin work in the bag
  const bagItems: Product[] = catalog.filter((product: Product) => bag[product.id]);
  const bagCount = Object.keys(bag).length;
  const bagGrams: number = bagItems.reduce(
    (sum: number, product: Product) => sum + bag[product.id] * product.weightGrams,
    0,
  );
  const bagTotal: number = bagItems.reduce(
    (sum: number, product: Product) => sum + bag[product.id] * product.price,
    0,
  );

  function updateBag(productId: string, change: number) {
    if (bagLoadStatusRef.current !== "ready") {
      pendingBagChangesRef.current.push({ productId, change });
    }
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

  /** Ends the customer session on the server, then clears the signed-in state. Returns true on success. */
  async function signOut(): Promise<boolean> {
    try {
      const result = await api.signOut();
      if (!result.ok) {
        console.error("Could not sign out:", result.data.error);
        return false;
      }
    } catch (error) {
      console.error("Could not sign out:", error);
      return false;
    }
    updateSignedInPhone(null);
    window.dispatchEvent(new Event(CUSTOMER_SIGNED_OUT_EVENT));
    return true;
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
    categoryLabels,
    catalogLoading: productsState.loading,
    catalogError: productsState.error,
    productSearchResults,
    setProductSearchResults,
    promotion,
    bag,
    bagItems,
    bagCount,
    bagLoading: bagLoadStatus === "loading",
    bagPersistenceError,
    retryBagPersistence,
    bagGrams,
    bagTotal,
    updateBag,
    flyToBag,
    bagButtonRef,
    bagRing,
    bagOpen,
    setBagOpen,
    accountOpen,
    setAccountOpen,
    signedInPhone,
    setSignedInPhone: updateSignedInPhone,
    signOut,
    sessionLoading: customerSessionState.loading,
  };

  return <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>;
}