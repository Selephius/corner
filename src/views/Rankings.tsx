import Link from "@/components/Link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { RankingsTable } from "@/components/RankingsTable";
import { DivisionSelect } from "@/components/DivisionSelect";
import { Card } from "@/components/ui";
import { WEIGHT_CLASSES, getRankings, rankingKeys } from "@/lib/data";
import { toRows } from "@/lib/rows";
import { alternates, fmt, i18n, type Locale } from "@/i18n";

const KEYS = rankingKeys();

export const rankingsParams = () => KEYS.map((division) => ({ division }));

export function rankingsMeta(locale: Locale, division: string): Metadata {
  const { t, div } = i18n(locale);
  return { title: fmt(t.rankings.metaTitle, { div: div(division) }), alternates: alternates(locale, `/rankings/${division}/`) };
}

export default function Rankings({ locale, division }: { locale: Locale; division: string }) {
  if (!KEYS.includes(division)) notFound();
  const { t, href, div } = i18n(locale);
  const rows = toRows(getRankings(division, division === "p4p" || division === "women" ? 30 : 20));
  const w = WEIGHT_CLASSES.find((x) => x.slug === division);
  const kg = w?.limitLb ? (Math.round(w.limitLb * 0.4536 * 10) / 10).toLocaleString(locale) : "";

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
      <DivisionSelect current={division} label={t.rankings.division} options={KEYS.map((k) => ({ key: k, name: div(k) }))} />
      <aside className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-mute">{t.rankings.divisions}</h2>
        <ul className="flex flex-col gap-1">
          {KEYS.map((k) => (
            <li key={k}>
              <Link
                href={href(`/rankings/${k}`)}
                className={`block rounded-md px-3 py-1.5 text-sm ${k === division ? "bg-blood font-semibold text-white" : "text-mute hover:bg-panel hover:text-white"}`}
              >
                {div(k)}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
      <div className="min-w-0">
        <h1 className="font-display text-4xl uppercase sm:text-5xl">{div(division)}</h1>
        <p className="mt-1 text-sm text-mute">
          {w?.limitLb ? `${fmt(t.rankings.limit, { lb: w.limitLb, kg })} · ` : ""}
          {fmt(t.rankings.sub, { n: rows.length })}
        </p>
        <Card className="mt-6">
          <RankingsTable rows={rows} showDivision={division === "p4p" || division === "women"} />
        </Card>
      </div>
    </div>
  );
}
