import View, { fightMeta, fightParams } from "@/views/Fight";
import type { Locale } from "@/i18n";

export const generateStaticParams = fightParams;
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; pair: string }> }) {
  const { locale, pair } = await params;
  return fightMeta(locale as Locale, pair);
}

export default async function Page({ params }: { params: Promise<{ locale: string; pair: string }> }) {
  const { locale, pair } = await params;
  return <View locale={locale as Locale} pair={pair} />;
}
