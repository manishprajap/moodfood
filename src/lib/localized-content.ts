export type HindiTranslations<Key extends string> = {
  hi?: Partial<Record<Key, string>>;
};

export type ProductTranslationKey =
  | "name"
  | "cuisine"
  | "description"
  | "badge"
  | "ingredients"
  | "storageInstructions"
  | "allergenAdvice";

export type ProductTranslationFields = Partial<Record<ProductTranslationKey, string>>;
export type ProductTranslations = HindiTranslations<ProductTranslationKey>;
export type CategoryTranslations = HindiTranslations<"name">;
export type AboutUsTranslations = HindiTranslations<"title" | "body">;
export type WhatsNewTranslations = HindiTranslations<"title" | "description">;

type TranslationParseResult<Key extends string> =
  | { value: HindiTranslations<Key> | null | undefined }
  | { error: string };

export function parseHindiTranslations<Key extends string>(
  input: unknown,
  fieldLimits: Record<Key, number>,
): TranslationParseResult<Key> {
  if (input === undefined) return { value: undefined };
  if (input === null) return { value: null };
  if (typeof input !== "object" || Array.isArray(input)) {
    return { error: "Translations must be an object." };
  }

  const translationRecord = input as Record<string, unknown>;
  if (Object.keys(translationRecord).some((language) => language !== "hi")) {
    return { error: "Only Hindi translations are supported here." };
  }
  if (translationRecord.hi === undefined) return { value: null };
  if (typeof translationRecord.hi !== "object" || translationRecord.hi === null || Array.isArray(translationRecord.hi)) {
    return { error: "Hindi translations must be an object." };
  }

  const hindiRecord = translationRecord.hi as Record<string, unknown>;
  const values: Partial<Record<Key, string>> = {};
  for (const [field, value] of Object.entries(hindiRecord)) {
    if (!Object.prototype.hasOwnProperty.call(fieldLimits, field)) {
      return { error: `Unsupported Hindi translation field: ${field}.` };
    }
    if (typeof value !== "string") {
      return { error: `Hindi translation for ${field} must be text.` };
    }
    const text = value.trim();
    if (text.length > fieldLimits[field as Key]) {
      return { error: `Hindi translation for ${field} is too long.` };
    }
    if (text) values[field as Key] = text;
  }

  return {
    value: Object.keys(values).length ? { hi: values } : null,
  };
}
