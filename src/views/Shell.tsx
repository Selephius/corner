import type { Metadata, Viewport } from "next";
import { Anton, Inter, Oswald } from "next/font/google";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { CommandK } from "@/components/CommandK";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { LocaleProvider } from "@/i18n/client";
import { AS_OF } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { i18n, LOCALE_META, type Locale } from "@/i18n";

// Anton has Latin only: Cyrillic headings fall through to Oswald, Japanese to the system's Japanese font.
const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", adjustFontFallback: false });
const oswald = Oswald({ weight: "600", subsets: ["cyrillic"], variable: "--font-oswald", preload: false, adjustFontFallback: false });
const inter = Inter({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-inter" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // use the full screen on phones with a notch; content is padded with safe-area insets
  themeColor: "#0b0b0d",
  colorScheme: "dark",
};

export function shellMetadata(locale: Locale): Metadata {
  const { t } = i18n(locale);
  return {
    metadataBase: new URL(SITE_URL),
    openGraph: { siteName: "CORNER.", type: "website", locale: LOCALE_META[locale].intl.replace("-", "_") },
    twitter: { card: "summary_large_image" },
    title: { default: t.meta.siteTitle, template: "%s · CORNER." },
    description: t.meta.siteDesc,
  };
}

export function Shell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const { t, href, date } = i18n(locale);
  const NAV = [
    { href: "/rankings/p4p", label: t.nav.rankings },
    { href: "/organizations", label: t.nav.belts },
    { href: "/matchups", label: t.nav.wanted },
    { href: "/legends", label: t.nav.legends },
    { href: "/compare", label: t.nav.compare },
    { href: "/methodology", label: t.nav.methodology },
  ];
  return (
    <html lang={locale} className={`${anton.variable} ${oswald.variable} ${inter.variable}`}>
      <body className="min-h-screen">
        <LocaleProvider locale={locale}>
          <a href="#main" className="skip-link">
            {t.meta.skip}
          </a>
          <header className="site-header safe-x sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:h-16 sm:gap-4 lg:gap-8">
              <Logo href={href("/")} />
              <nav aria-label="Main" className="hidden gap-6 text-sm font-semibold uppercase tracking-wider text-mute xl:flex">
                {NAV.map((n) => (
                  <Link key={n.href} href={href(n.href)} className="whitespace-nowrap hover:text-white">
                    {n.label}
                  </Link>
                ))}
              </nav>
              <div className="ml-auto flex items-center gap-2">
                <CommandK />
                <LanguageSwitcher />
              </div>
            </div>
            <nav aria-label="Main" className="mx-auto flex max-w-7xl flex-wrap gap-x-1 gap-y-1 px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-mute xl:hidden">
              {NAV.map((n) => (
                <Link key={n.href} href={href(n.href)} className="whitespace-nowrap rounded-md px-2 py-1.5 hover:bg-panel hover:text-white">
                  {n.label}
                </Link>
              ))}
            </nav>
          </header>
          <main id="main" className="safe-px mx-auto max-w-7xl py-6 sm:py-8">{children}</main>
          <footer className="safe-x safe-b mt-16 border-t border-line">
            <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-xs text-mute md:flex-row md:justify-between md:gap-8">
              <span>
                <span className="font-display text-base text-white">CORNER<span className="text-blood">.</span></span> · {t.meta.about}
              </span>
              <span>
                {t.meta.dataFrom}{" "}
                <a href="https://en.wikipedia.org" className="underline hover:text-white" target="_blank" rel="noopener noreferrer">Wikipedia</a> /
                Wikimedia Commons (
                <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline hover:text-white" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>
                ; {t.meta.photoLicences}) · {t.meta.updated.replace("{date}", date(AS_OF))}
              </span>
            </div>
          </footer>
        </LocaleProvider>
      </body>
    </html>
  );
}
