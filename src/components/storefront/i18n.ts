import type { Product } from "@/lib/catalog";
import { translations } from "./translations-data";

export { translations };
export type Language = keyof typeof translations;
export type SiteTranslation = (typeof translations)[Language];

export const LANGUAGE_STORAGE_KEY = "moodfood-language";
export const LANGUAGE_CHANGE_EVENT = "moodfood-language-change";

/* ---------- Language store (localStorage, SSR safe) ---------- */
export function getStoredLanguage(): Language {
  return window.localStorage.getItem(LANGUAGE_STORAGE_KEY) === "hi" ? "hi" : "en";
}

export function subscribeToLanguage(onChange: () => void) {
  window.addEventListener(LANGUAGE_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(LANGUAGE_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function storeLanguage(language: Language) {
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
}

/* ---------- Merge database copy over the built-in copy ---------- */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function matchesShape(template: unknown, value: unknown): boolean {
  if (typeof template === "string") return typeof value === "string" && value.trim() !== "";
  if (typeof template === "number" || typeof template === "boolean") return typeof value === typeof template;
  if (Array.isArray(template)) {
    return (
      Array.isArray(value) &&
      value.length === template.length &&
      template.every((item, index) => matchesShape(item, value[index]))
    );
  }
  if (isPlainObject(template)) {
    return isPlainObject(value) && Object.keys(template).every((key) => matchesShape(template[key], value[key]));
  }
  return false;
}

export function mergeCopy<T>(base: T, override: unknown): T {
  if (override === undefined || override === null) return base;
  if (typeof base === "string") {
    return (typeof override === "string" && override.trim() !== "" ? override : base) as T;
  }
  if (typeof base === "number" || typeof base === "boolean") {
    return (typeof override === typeof base ? override : base) as T;
  }
  if (Array.isArray(base)) {
    if (!Array.isArray(override) || base.length === 0) return base;
    const template = base[0];
    const items = override.filter((item) => matchesShape(template, item));
    return (items.length > 0 ? items : base) as T;
  }
  if (isPlainObject(base)) {
    if (!isPlainObject(override)) return base;
    const merged: Record<string, unknown> = {};
    for (const key of Object.keys(base)) merged[key] = mergeCopy(base[key], override[key]);
    return merged as T;
  }
  return base;
}

/* ---------- Safe URLs ---------- */
export function safeHref(href: string | null | undefined, fallback = "#menu") {
  return href && /^(#|\/(?!\/))/.test(href) ? href : fallback;
}

export function safeImageUrl(url: string | null | undefined, fallback: string) {
  if (!url || /['"()\\\s]/.test(url)) return fallback;
  return /^(https:\/\/|\/(?!\/))/.test(url) ? url : fallback;
}

/* ---------- Product / server message localisation ---------- */
export function localizeProductText(value: string, language: Language) {
  if (language === "en") return value;
  const byLabel: Record<string, string> = {
    Kebabs: "कबाब",
    Avadhi: "अवधी",
    "Frozen Foods": "जमे हुए खाद्य पदार्थ",
    Marinades: "मैरिनेड",
    Curries: "करी",
    Snacks: "स्नैक्स",
    Andhra: "आंध्रा",
    Lucknowi: "लखनवी",
    Mughlai: "मुग़लई",
    "House special": "खास व्यंजन",
    Bestseller: "सबसे पसंदीदा",
    "Customer favourite": "ग्राहकों की पसंद",
    "Freezer favourite": "फ्रीज़र की पसंद",
    Marinade: "मैरिनेड",
  };
  return byLabel[value] ?? value;
}

export function localizeProduct(product: Product, language: Language, categoryLabel?: string): Product {
  const translation = product.translations?.hi;
  if (language === "en" || !translation) {
    if (language === "en") return product;
    return {
      ...product,
      category: categoryLabel ?? localizeProductText(product.category, language),
      cuisine: localizeProductText(product.cuisine, language),
      badge: product.badge ? localizeProductText(product.badge, language) : undefined,
    };
  }
  return {
    ...product,
    category: categoryLabel ?? localizeProductText(product.category, language),
    name: translation.name?.trim() || product.name,
    cuisine: translation.cuisine?.trim() || localizeProductText(product.cuisine, language),
    description: translation.description?.trim() || product.description,
    badge: translation.badge?.trim() || (product.badge ? localizeProductText(product.badge, language) : undefined),
    ingredients: translation.ingredients?.trim() || product.ingredients,
    storageInstructions: translation.storageInstructions?.trim() || product.storageInstructions,
    allergenAdvice: translation.allergenAdvice?.trim() || product.allergenAdvice,
  };
}

export function localizeServerMessage(message: string, language: Language) {
  if (language === "en") return message;
  return translations.hi.apiMessages[message as keyof typeof translations.hi.apiMessages] ?? message;
}
