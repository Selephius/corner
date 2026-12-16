import View, { legalMeta } from "@/views/Legal";
import type { Locale } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return legalMeta(locale as Locale, "contact");
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <View locale={locale as Locale} page="contact" />;
}
