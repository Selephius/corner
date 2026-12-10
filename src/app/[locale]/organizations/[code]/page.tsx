import View, { organizationMeta, organizationParams } from "@/views/Organization";
import type { Locale } from "@/i18n";

export const generateStaticParams = organizationParams;
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; code: string }> }) {
  const { locale, code } = await params;
  return organizationMeta(locale as Locale, code);
}

export default async function Page({ params }: { params: Promise<{ locale: string; code: string }> }) {
  const { locale, code } = await params;
  return <View locale={locale as Locale} code={code} />;
}
