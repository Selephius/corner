import View, { fighterMeta, fighterParams } from "@/views/Fighter";
import type { Locale } from "@/i18n";

export const generateStaticParams = fighterParams;
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  return fighterMeta(locale as Locale, slug);
}

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  return <View locale={locale as Locale} slug={slug} />;
}
