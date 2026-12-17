import Script from "next/script";
import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Libre_Franklin } from "next/font/google";
import Link from "@/components/Link";
import { Logo } from "@/components/Logo";
import { NavLink } from "@/components/NavLink";
import { CommandK } from "@/components/CommandK";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { AccountButton, AccountProvider } from "@/components/Account";
import { LocaleProvider } from "@/i18n/client";
import { AS_OF } from "@/lib/data";
import { GOOGLE_SITE_VERIFICATION, SITE_URL } from "@/lib/site";
import { i18n, LOCALE_META, type Locale } from "@/i18n";

// Big Shoulders: condensed display face drawn after Chicago's old fight and street posters (headings, big numbers)
const display = Big_Shoulders({ weight: ["800"], subsets: ["latin", "latin-ext"], variable: "--font-display-face" });
// Libre Franklin: a Franklin Gothic revival, the typeface of classic sports pages (body text)
const text = Libre_Franklin({ subsets: ["latin", "latin-ext"], variable: "--font-text-face" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // use the full screen on phones with a notch; content is padded with safe-area insets
  themeColor: "#0f1422",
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
    ...(GOOGLE_SITE_VERIFICATION ? { verification: { google: GOOGLE_SITE_VERIFICATION } } : {}),
  };
}

export function Shell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const { t, href, date } = i18n(locale);
  const NAV = [
    { href: "/rankings/p4p", label: t.nav.rankings },
    { href: "/upcoming", label: t.nav.upcoming },
    { href: "/organizations", label: t.nav.belts },
    { href: "/special-belts", label: t.nav.special },
    { href: "/matchups", label: t.nav.wanted },
    { href: "/legends", label: t.nav.legends },
    { href: "/compare", label: t.nav.compare },
  ];
  return (
    <html lang={locale} className={`${display.variable} ${text.variable}`}>
      <body className="min-h-screen">
        <LocaleProvider locale={locale}>
          <AccountProvider>
          <a href="#main" className="skip-link">
            {t.meta.skip}
          </a>
          <header className="site-header safe-x sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:h-16 sm:gap-4 lg:gap-8">
              <Logo href={href("/")} />
              <nav aria-label="Main" className="hidden gap-6 text-sm font-semibold text-mute xl:flex">
                {NAV.map((n) => (
                  <NavLink key={n.href} href={href(n.href)} section={"/" + n.href.split("/")[1]} className="whitespace-nowrap hover:text-white" activeClassName="text-white underline decoration-blood decoration-2 underline-offset-[10px]">
                    {n.label}
                  </NavLink>
                ))}
              </nav>
              <div className="ml-auto flex items-center gap-2">
                <CommandK />
                <AccountButton />
                <LanguageSwitcher />
              </div>
            </div>
            <nav aria-label="Main" className="no-scrollbar mx-auto flex max-w-7xl snap-x gap-1 overflow-x-auto pb-2 pl-2 pr-10 text-xs font-semibold text-mute [mask-image:linear-gradient(to_right,black_85%,transparent)] xl:hidden">
              {NAV.map((n) => (
                <NavLink key={n.href} href={href(n.href)} section={"/" + n.href.split("/")[1]} className="shrink-0 snap-start whitespace-nowrap rounded-md px-2.5 py-1.5 hover:bg-panel hover:text-white" activeClassName="bg-panel text-white shadow-[inset_0_-2px_0_var(--color-blood)]">
                  {n.label}
                </NavLink>
              ))}
            </nav>
          </header>
          <main id="main" className="safe-px mx-auto max-w-7xl py-6 sm:py-8">{children}</main>
          <footer className="safe-x safe-b mt-16 border-t border-line">
            <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-xs text-mute md:flex-row md:justify-between md:gap-8">
              <span className="flex flex-col">
                <span>
                <span className="font-display text-base text-white">CORNER<span className="text-blood">.</span></span> · {t.meta.about}{" "}
                <Link href={href("/methodology")} className="underline hover:text-white">{t.nav.methodology}</Link>
                </span>
                <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  <Link href={href("/privacy")} className="hover:text-white">{t.legal.footer.privacy}</Link>
                  <Link href={href("/terms")} className="hover:text-white">{t.legal.footer.terms}</Link>
                  <Link href={href("/contact")} className="hover:text-white">{t.legal.footer.contact}</Link>
                </span>
              </span>
              <span>
                {t.meta.dataFrom}{" "}
                <a href="https://en.wikipedia.org" className="underline hover:text-white" target="_blank" rel="noopener noreferrer">Wikipedia</a> /
                Wikimedia Commons (
                <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline hover:text-white" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>
                ) · {t.meta.updated.replace("{date}", date(AS_OF))}
              </span>
            </div>
          </footer>
          </AccountProvider>
        </LocaleProvider>
  <script
  defer
  src="https://static.cloudflareinsights.com/beacon.min.js"
  data-cf-beacon='{"token": "50057309fc6247f882ef3f08d3bc37da"}'
/>
      </body>
    </html>
  );
}
