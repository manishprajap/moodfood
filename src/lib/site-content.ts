// lib/site-content.ts
// Loads the editable storefront sections (Why Us, About Us, What's New headings, FAQ…) from MySQL.
// Used by app/api/site-content/route.ts and, optionally, by your page files for server rendering.
import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { siteSections } from "@/db/schema";

/** Sections that can be edited from the database. Each key matches a section in the Storefront copy. */
export const SITE_SECTION_KEYS = [
  "whyUs", // Why Us: eyebrow, title, description, reasons[]
  "story", // About Us: image, imageAlt, eyebrow, title, emphasized, paragraphOne, paragraphTwo…
  "whatsNew", // What's New headings (the cards themselves come from whats_new_items)
  "testimonials",
  "faq",
  "cuisines",
  "how",
  "frozen",
  "cta",
] as const;

const SITE_LANGUAGES = ["en", "hi"] as const;

export type SiteLanguage = (typeof SITE_LANGUAGES)[number];
export type SiteContent = Partial<Record<SiteLanguage, Record<string, unknown>>>;

/** JSON columns usually arrive parsed, but some MySQL/MariaDB setups return a string. */
function parseContent(value: unknown): Record<string, unknown> | null {
  let data = value;
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch {
      return null;
    }
  }
  return data && typeof data === "object" && !Array.isArray(data)
    ? (data as Record<string, unknown>)
    : null;
}

export async function getSiteContent(): Promise<SiteContent> {
  try {
    const rows = await getDb()
      .select({
        sectionKey: siteSections.sectionKey,
        language: siteSections.language,
        content: siteSections.content,
      })
      .from(siteSections)
      .where(
        and(
          eq(siteSections.active, true),
          inArray(siteSections.language, [...SITE_LANGUAGES]),
          inArray(siteSections.sectionKey, [...SITE_SECTION_KEYS]),
        ),
      );

    const content: SiteContent = {};
    for (const row of rows) {
      const data = parseContent(row.content);
      if (!data) continue;
      (content[row.language as SiteLanguage] ??= {})[row.sectionKey] = data;
    }
    return content;
  } catch (error) {
    console.error("Failed to load site content", error);
    return {};
  }
}