import Link from "@/components/Link";
import type { Metadata } from "next";
import { rankingKeys } from "@/lib/data";
import { alternates, i18n, type Locale } from "@/i18n";

export const rankingsIndexMeta = (locale: Locale): Metadata => ({ title: i18n(locale).t.rankings.title, alternates: alternates(locale, "/rankings/") });

export default function RankingsIndex({ locale }: { locale: Locale }) {
  const { t, href, div } = i18n(locale);
  return (
    <div>
      <h1 className="font-display text-5xl uppercase">{t.rankings.title}</h1>
      <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {rankingKeys().map((k) => (
          <li key={k}>
            <Link href={href(`/rankings/${k}`)} className="block rounded-lg border border-line bg-panel px-4 py-3 font-semibold hover:border-mute">
              {div(k)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
