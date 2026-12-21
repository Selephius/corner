// Fighter stories of a similar length, per language (scripts/import-stories.mjs).
import data from "@/data/stories.json";
import type { Locale } from "@/i18n/config";
import { MANUAL_STORIES } from "@/data/manualStories";

type Story = { url: string; story: string[] };
const byLang = data as unknown as Record<string, Record<string, Story> | undefined>;

/** Story in the page's language if one exists, else the English one; `local` tells which. */
export function storyFor(locale: Locale, slug: string): (Story & { local: boolean }) | null {
  const manual = MANUAL_STORIES[slug]; // hand-written, every language (no Wikipedia article)
  if (manual) return { url: "", story: manual[locale], local: true };
  const own = byLang[locale]?.[slug];
  if (own) return { ...own, local: true };
  const en = byLang.en?.[slug];
  return en ? { ...en, local: locale === "en" } : null;
}
