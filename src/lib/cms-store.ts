import { promises as fs } from "fs";
import path from "path";

export type CmsType = "why-us" | "about-us" | "faq";

export type CmsItem = {
  id: string;
  order: number;
  active: boolean;
  updatedAt: string;
  [key: string]: string | number | boolean;
};

/** Allowed text fields + required ones per content type. */
export const CMS_SCHEMA: Record<CmsType, { fields: string[]; required: string[] }> = {
  "why-us": { fields: ["title", "description", "icon"], required: ["title", "description"] },
  "about-us": { fields: ["title", "body", "imageUrl"], required: ["title", "body"] },
  faq: { fields: ["question", "answer"], required: ["question", "answer"] },
};

export const isCmsType = (v: string): v is CmsType => v in CMS_SCHEMA;

/*
 * File-based storage so this works out of the box locally.
 * On Vercel/serverless the filesystem is read-only: replace the three
 * functions below with your DB (Prisma, Supabase, Mongo...) and nothing else changes.
 */
const FILE = path.join(process.cwd(), "data", "cms.json");

async function readAll(): Promise<Record<string, CmsItem[]>> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}

async function writeAll(data: Record<string, CmsItem[]>) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2));
}

export async function listItems(type: CmsType): Promise<CmsItem[]> {
  const all = await readAll();
  return (all[type] ?? []).sort((a, b) => a.order - b.order);
}

export async function saveItem(type: CmsType, item: Omit<CmsItem, "id" | "updatedAt"> & { id?: string }) {
  const all = await readAll();
  const list = all[type] ?? [];
  const now = new Date().toISOString();
  const index = item.id ? list.findIndex((x) => x.id === item.id) : -1;

  let saved: CmsItem;
  if (index >= 0) {
    saved = { ...list[index], ...item, id: list[index].id, updatedAt: now };
    list[index] = saved;
  } else {
    saved = { ...item, id: crypto.randomUUID(), updatedAt: now } as CmsItem;
    list.push(saved);
  }
  all[type] = list;
  await writeAll(all);
  return saved;
}

export async function removeItem(type: CmsType, id: string) {
  const all = await readAll();
  const list = all[type] ?? [];
  const next = list.filter((x) => x.id !== id);
  all[type] = next;
  await writeAll(all);
  return next.length !== list.length;
}
