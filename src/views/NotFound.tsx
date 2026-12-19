import Link from "@/components/Link";
import { i18n, type Locale } from "@/i18n";
import { FightFallback } from "@/components/FightFallback";

export default function NotFound({ locale = "en" }: { locale?: Locale }) {
  const { t, href } = i18n(locale);
  return (
    <div className="py-24 text-center">
      <FightFallback />
      <h1 className="font-display text-7xl uppercase">{t.notFound.title}</h1>
      <p className="mt-2 text-mute">{t.notFound.text}</p>
      <Link href={href("/")} className="mt-6 inline-block text-blood">{t.notFound.back}</Link>
    </div>
  );
}
