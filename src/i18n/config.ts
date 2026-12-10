// Supported languages. English is the default and lives at the site root;
// every other language is served under /<code>/… (e.g. /cs/rankings/p4p/).
export const LOCALES = ["en", "cs", "pl", "de", "ru", "uk", "es", "ja"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const OTHER_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE);

/** Native name, flag (ISO country code of the SVG in /public/flags) and Intl tag for each language. */
export const LOCALE_META: Record<Locale, { name: string; flag: string; intl: string }> = {
  en: { name: "English", flag: "GB", intl: "en-GB" },
  cs: { name: "Čeština", flag: "CZ", intl: "cs-CZ" },
  pl: { name: "Polski", flag: "PL", intl: "pl-PL" },
  de: { name: "Deutsch", flag: "DE", intl: "de-DE" },
  ru: { name: "Русский", flag: "RU", intl: "ru-RU" },
  uk: { name: "Українська", flag: "UA", intl: "uk-UA" },
  es: { name: "Español", flag: "ES", intl: "es-ES" },
  ja: { name: "日本語", flag: "JP", intl: "ja-JP" },
};

export const isLocale = (x: string | undefined | null): x is Locale => !!x && (LOCALES as readonly string[]).includes(x);

/** Path of a page in a given language: "/rankings" → "/cs/rankings". */
export const localePath = (locale: Locale, path: string) => (locale === DEFAULT_LOCALE ? path : `/${locale}${path === "/" ? "" : path}`);

/** Strip a language prefix: "/cs/rankings/p4p/" → "/rankings/p4p/". */
export function stripLocale(path: string): string {
  const m = path.match(/^\/([a-z]{2})(?=\/|$)(.*)$/);
  return m && isLocale(m[1]) ? m[2] || "/" : path;
}
