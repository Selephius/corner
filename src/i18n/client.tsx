"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_LOCALE, i18n, type Locale } from "./index";

const Ctx = createContext<Locale>(DEFAULT_LOCALE);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <Ctx.Provider value={locale}>{children}</Ctx.Provider>;
}

export const useLocale = () => useContext(Ctx);

/** Translations + locale-aware helpers in client components. */
export function useI18n() {
  const locale = useLocale();
  return useMemo(() => i18n(locale), [locale]);
}
