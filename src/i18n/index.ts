// Translation helpers usable from both server and client components.
import { createElement, Fragment, type ReactNode } from "react";
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, localePath, type Locale } from "./config";
import en, { type Messages } from "./messages/en";
import cs from "./messages/cs";
import pl from "./messages/pl";
import de from "./messages/de";
import ru from "./messages/ru";
import uk from "./messages/uk";
import es from "./messages/es";
import ja from "./messages/ja";

export * from "./config";
export type { Messages };

const DICTS: Record<Locale, Messages> = { en, cs, pl, de, ru, uk, es, ja };
export const getDict = (locale: Locale): Messages => DICTS[locale] ?? DICTS[DEFAULT_LOCALE];

/** Fill {placeholders}. */
export function fmt(s: string, vars: Record<string, string | number> = {}) {
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/** Pick the right plural form for n (Intl.PluralRules categories, falling back to "other"). */
export function plural(forms: Record<string, string>, n: number, locale: Locale) {
  const cat = new Intl.PluralRules(LOCALE_META[locale].intl).select(n);
  return fmt(forms[cat] ?? forms.other, { n });
}

/** Render **bold** and *italic* in a translated string. */
export function rich(s: string): ReactNode {
  const parts = s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return createElement(
    Fragment,
    null,
    ...parts.map((p, i) =>
      p.startsWith("**")
        ? createElement("strong", { key: i, className: "text-white" }, p.slice(2, -2))
        : p.startsWith("*") && p.length > 2
          ? createElement("em", { key: i }, p.slice(1, -1))
          : p,
    ),
  );
}

/** Localized division name: "women-flyweight" → "Ženy – Muší váha". */
export function divName(t: Messages, slug: string) {
  if (t.div[slug]) return t.div[slug];
  if (slug.startsWith("women-")) {
    const base = t.div[slug.slice(6)];
    if (base) return fmt(t.div.womenOf, { div: base });
  }
  return slug;
}

export function fmtDate(iso: string | null | undefined, locale: Locale, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(LOCALE_META[locale].intl, { ...opts, timeZone: "UTC" });
}

/** Everything a page needs for one language. */
export function i18n(locale: Locale) {
  const t = getDict(locale);
  return {
    locale,
    t,
    href: (path: string) => localePath(locale, path),
    date: (iso: string | null | undefined, opts?: Intl.DateTimeFormatOptions) => fmtDate(iso, locale, opts),
    div: (slug: string) => divName(t, slug),
    plural: (forms: Record<string, string>, n: number) => plural(forms, n, locale),
    status: (s: string) => t.status[s] ?? s,
    stance: (s: string | null | undefined) => (s ? (t.stance[s] ?? s) : "—"),
  };
}
export type I18n = ReturnType<typeof i18n>;

/** hreflang alternates + canonical for a page path (without language prefix). */
export function alternates(locale: Locale, path: string) {
  return {
    canonical: localePath(locale, path),
    languages: { ...Object.fromEntries(LOCALES.map((l) => [LOCALE_META[l].intl.slice(0, 2), localePath(l, path)])), "x-default": path },
  };
}
