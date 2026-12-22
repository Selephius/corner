import Link from "@/components/Link";
import type { Metadata } from "next";
import { Avatar, flag } from "@/components/ui";
import { getRankings, rankingKeys } from "@/lib/data";
import { alternates, i18n, type Locale } from "@/i18n";

export const rankingsIndexMeta = (locale: Locale): Metadata => ({ title: i18n(locale).t.rankings.title, alternates: alternates(locale, "/rankings/") });

/** Every division with its current number one (photo, rating) and the next two, so the index already tells something. */
export default function RankingsIndex({ locale }: { locale: Locale }) {
  const { t, href, div } = i18n(locale);
  const surname = (n: string) => n.replace(/\s+(Jr\.?|Sr\.?|II|III)$/i, "").split(" ").at(-1);
  return (
    <div>
      <h1 className="font-display text-5xl uppercase">{t.rankings.title}</h1>
      {[
        { label: t.rankings.men, keys: rankingKeys().filter((k) => k !== "women" && !k.startsWith("women-")), name: (k: string) => div(k) },
        { label: t.rankings.women, keys: rankingKeys().filter((k) => k === "women" || k.startsWith("women-")), name: (k: string) => div(k === "women" ? "p4p" : k.slice(6)) },
      ].map((g) => (
        <section key={g.label} className="mt-10">
          <h2 className="font-display text-3xl uppercase">{g.label}</h2>
          <ul className="mt-3 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {g.keys.map((k) => {
              const [first, ...next] = getRankings(k, 3);
              return (
                <li key={k} className="border-t border-line">
                  <Link href={href(`/rankings/${k}`)} className="group flex items-center gap-3 py-3">
                    {first && <Avatar name={first.fighter.name} image={first.fighter.image?.src} size={48} />}
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-mute">{g.name(k)}</span>
                      <span className="block truncate font-semibold group-hover:text-blood">
                        {first ? <>{flag(first.fighter.country)} {first.fighter.name}</> : "—"}
                      </span>
                      {next.length > 0 && (
                        <span className="block truncate text-xs text-mute">
                          {next.map((r) => `${r.rank}. ${surname(r.fighter.name)}`).join("  ·  ")}
                        </span>
                      )}
                    </span>
                    {first && <span className="font-display text-2xl tabular">{Math.round(first.fighter.rating)}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
