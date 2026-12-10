import { notFound } from "next/navigation";
import { Shell, shellMetadata } from "@/views/Shell";
import { OTHER_LOCALES, isLocale } from "@/i18n";

export { viewport } from "@/views/Shell";
export const dynamicParams = false;
export const generateStaticParams = () => OTHER_LOCALES.map((locale) => ({ locale }));

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return isLocale(locale) ? shellMetadata(locale) : {};
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <Shell locale={locale}>{children}</Shell>;
}
