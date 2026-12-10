// The real <html> lives in the language layouts: app/(en)/layout.tsx (English, site root)
// and app/[locale]/layout.tsx (/cs, /pl, …). This root layout only passes through.
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
