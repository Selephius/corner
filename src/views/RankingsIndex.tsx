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
      {[
        { label: t.rankings.men, keys: rankingKeys().filter((k) => k !== "women" && !k.startsWith("women-")), name: (k: string) => div(k) },
        { label: t.rankings.women, keys: rankingKeys().filter((k) => k === "women" || k.startsWith("women-")), name: (k: string) => div(k === "women" ? "p4p" : k.slice(6)) },
      ].map((g) => (
        <section key={g.label} className="mt-8">
          <h2 className="font-display text-2xl uppercase text-mute">{g.label}</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {g.keys.map((k) => (
              <li key={k}>
                <Link href={href(`/rankings/${k}`)} className="block rounded-lg border border-line bg-panel px-4 py-3 font-semibold hover:border-mute">
                  {g.name(k)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
