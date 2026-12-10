// Fighter stories of a similar length, per language (scripts/import-stories.mjs).
import data from "@/data/stories.json";
import type { Locale } from "@/i18n/config";

type Story = { url: string; story: string[] };
const byLang = data as unknown as Record<string, Record<string, Story> | undefined>;

/** Story in the page's language if one exists, else the English one; `local` tells which. */
export function storyFor(locale: Locale, slug: string): (Story & { local: boolean }) | null {
  const own = byLang[locale]?.[slug];
  if (own) return { ...own, local: true };
  const en = byLang.en?.[slug];
  return en ? { ...en, local: locale === "en" } : null;
}
