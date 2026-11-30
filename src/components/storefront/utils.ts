import type React from "react";
import { advanceOrderHours, whatsappNumber } from "@/lib/catalog";

export const contact = {
  phoneDisplay: "+91 95999 44745",
  phoneHref: "tel:+919599944745",
  instagram: "https://www.instagram.com/mood.foodworld",
  // TODO: replace with the real Mood Food Facebook page link
  facebook: "https://www.facebook.com/",
} as const;

export function whatsAppUrl(message: string) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function minimumDeliveryDateTimeLocal() {
  const date = new Date(Date.now() + advanceOrderHours * 60 * 60 * 1000);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

/** Sets the --d CSS variable used for animation / transition delays. */
export const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;
