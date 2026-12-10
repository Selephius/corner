import View, { rankingsIndexMeta } from "@/views/RankingsIndex";
import type { Locale } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return rankingsIndexMeta(locale as Locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <View locale={locale as Locale} />;
}
