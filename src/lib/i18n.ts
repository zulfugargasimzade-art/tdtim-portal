import {
  LOCALES,
  LOCALE_META,
  TRANSLATION_STATUSES,
  type Locale,
  type SiteDictionary,
  type TranslationStatus,
} from "./i18n/types";
import { TR_DICT, AZ_DICT } from "./i18n/tr-az";
import { EN_DICT, RU_DICT } from "./i18n/en-ru";
import { KK_DICT, UZ_DICT } from "./i18n/kk-uz";

export {
  LOCALES,
  LOCALE_META,
  TRANSLATION_STATUSES,
  type Locale,
  type SiteDictionary,
  type TranslationStatus,
};

export function isValidLocale(val: string): val is Locale {
  return (LOCALES as readonly string[]).includes(val);
}

export function resolveLocale(val?: string): Locale {
  if (val && isValidLocale(val)) return val;
  return "tr";
}

export type LocalizedRecord = Partial<Record<Locale, string>>;

const DICTIONARIES: Record<Locale, SiteDictionary> = {
  tr: TR_DICT,
  az: AZ_DICT,
  en: EN_DICT,
  ru: RU_DICT,
  kk: KK_DICT,
  uz: UZ_DICT,
};

export function getDictionary(locale: Locale): SiteDictionary {
  return DICTIONARIES[locale] || DICTIONARIES.tr;
}

/**
 * Strict localized lookup: NEVER silently leaks another language when the
 * requested locale has no translation. Returns `missing: true` and the
 * localized "not yet translated" message in the user's chosen language.
 */
export function parseLocalizedStrict(
  jsonOrText: string | null | undefined,
  locale: Locale
): { text: string; missing: boolean } {
  if (!jsonOrText) {
    return { text: getDictionary(locale).common.missingTranslation, missing: true };
  }
  try {
    const parsed = JSON.parse(jsonOrText) as LocalizedRecord;
    if (typeof parsed === "object" && parsed !== null) {
      const val = parsed[locale];
      if (typeof val === "string" && val.trim().length > 0) {
        return { text: val, missing: false };
      }
      return {
        text: getDictionary(locale).common.missingTranslation,
        missing: true,
      };
    }
    return { text: String(parsed), missing: false };
  } catch {
    // Plain non-JSON legacy text
    return { text: jsonOrText, missing: false };
  }
}

/**
 * Strict display helper used across all public pages.
 * Never returns Turkish/other language text when the requested locale is missing.
 */
export function parseLocalized(
  jsonOrText: string | null | undefined,
  locale: Locale
): string {
  return parseLocalizedStrict(jsonOrText, locale).text;
}

export function parseLocalizedMap(
  jsonOrText: string | null | undefined
): Record<Locale, string> {
  const empty: Record<Locale, string> = {
    tr: "",
    az: "",
    en: "",
    ru: "",
    kk: "",
    uz: "",
  };
  if (!jsonOrText) return empty;
  try {
    const parsed = JSON.parse(jsonOrText) as LocalizedRecord;
    return {
      tr: parsed.tr || "",
      az: parsed.az || "",
      en: parsed.en || "",
      ru: parsed.ru || "",
      kk: parsed.kk || "",
      uz: parsed.uz || "",
    };
  } catch {
    return { ...empty, tr: jsonOrText };
  }
}

export function parseJsonSafe<T>(
  jsonStr: string | null | undefined,
  fallback: T
): T {
  if (!jsonStr) return fallback;
  try {
    return JSON.parse(jsonStr) as T;
  } catch {
    return fallback;
  }
}

export function formatDateByLocale(dateInput: Date | string, locale: Locale): string {
  try {
    const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
    return d.toLocaleDateString(LOCALE_META[locale].bcp47, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return String(dateInput);
  }
}
