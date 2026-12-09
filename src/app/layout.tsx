import type { Metadata } from "next";
import { Anton, Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { Logo } from "@/components/Logo";
import { CommandK } from "@/components/CommandK";
import { AS_OF, searchIndex } from "@/lib/data";
import { fmtDate } from "@/components/ui";
import { SITE_URL } from "@/lib/site";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: { siteName: "CORNER.", type: "website" },
  twitter: { card: "summary_large_image" },
  title: { default: "CORNER. — Boxing Ratings & Rankings", template: "%s · CORNER." },
  description: "Data-driven world boxing rankings: Glicko-2 ratings, fighter profiles, head-to-head comparisons, legends and the most wanted fights.",
};

const NAV = [
  { href: "/rankings/p4p", label: "Rankings" },
  { href: "/organizations", label: "Belts" },
  { href: "/matchups", label: "Most Wanted" },
  { href: "/legends", label: "Legends" },
  { href: "/compare", label: "Compare" },
  { href: "/methodology", label: "Methodology" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${inter.variable}`}>
      <body className="min-h-screen">
        <header className="sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4">
            <Logo />
            <nav className="hidden gap-6 text-sm font-semibold uppercase tracking-wider text-mute md:flex">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="hover:text-white">
                  {n.label}
                </Link>
              ))}
            </nav>
            <div className="ml-auto">
              <CommandK items={searchIndex()} />
            </div>
          </div>
          <nav className="flex gap-5 overflow-x-auto px-4 pb-2 text-xs font-semibold uppercase tracking-wider text-mute md:hidden">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}>{n.label}</Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
        <footer className="mt-16 border-t border-line">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-xs text-mute md:flex-row md:justify-between">
            <span>
              <span className="font-display text-base text-white">CORNER<span className="text-blood">.</span></span> · Ratings computed with Glicko-2 + boxing modifiers. Independent; not affiliated with WBA, WBC, IBF or WBO.
            </span>
            <span>
              Records, bios &amp; photos from{" "}
              <a href="https://en.wikipedia.org" className="underline hover:text-white" target="_blank" rel="noopener noreferrer">Wikipedia</a> /
              Wikimedia Commons (
              <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline hover:text-white" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>
              ; photo licences on each profile) · updated {fmtDate(AS_OF)}
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
