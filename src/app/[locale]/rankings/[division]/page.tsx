import View, { rankingsMeta, rankingsParams } from "@/views/Rankings";
import type { Locale } from "@/i18n";

export const generateStaticParams = rankingsParams;
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; division: string }> }) {
  const { locale, division } = await params;
  return rankingsMeta(locale as Locale, division);
}

export default async function Page({ params }: { params: Promise<{ locale: string; division: string }> }) {
  const { locale, division } = await params;
  return <View locale={locale as Locale} division={division} />;
}
