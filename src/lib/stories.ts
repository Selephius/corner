// Fighter stories from other-language Wikipedias (scripts/import-stories.mjs).
import data from "@/data/stories.json";
import type { Locale } from "@/i18n/config";

type Stories = Record<string, { url: string; story: string[] }>;

export function localStory(locale: Locale, slug: string) {
  if (locale === "en") return null;
  const byLang = (data as unknown as Record<string, Stories | undefined>)[locale];
  return byLang?.[slug] ?? null;
}
