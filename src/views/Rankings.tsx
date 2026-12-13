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
  // men and women are separate tabs; each lists only its own divisions
  const isWomen = division === "women" || division.startsWith("women-");
  const keys = KEYS.filter((k) => (k === "women" || k.startsWith("women-")) === isWomen);
  // inside the women's tab the "Women's" prefix is implied
  const short = (k: string) => (k === "women" ? div("p4p") : isWomen ? div(k.replace(/^women-/, "")) : div(k));
  const tabs = (
    <div role="tablist" aria-label={t.rankings.title} className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-panel p-1 text-sm font-bold uppercase tracking-wider">
      {[
        { key: "p4p", label: t.rankings.men, on: !isWomen },
        { key: "women", label: t.rankings.women, on: isWomen },
      ].map((x) => (
        <Link
          key={x.key}
          href={href(`/rankings/${x.key}`)}
          role="tab"
          aria-selected={x.on}
          className={`rounded-md px-3 py-2 text-center ${x.on ? "bg-blood text-white" : "text-mute hover:bg-panel-2 hover:text-white"}`}
        >
          {x.label}
        </Link>
      ))}
    </div>
  );
  const kg = w?.limitLb ? (Math.round(w.limitLb * 0.4536 * 10) / 10).toLocaleString(locale) : "";

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
      <div className="space-y-3 lg:hidden">
        {tabs}
        <DivisionSelect current={division} label={t.rankings.division} options={keys.map((k) => ({ key: k, name: short(k) }))} />
      </div>
      <aside className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
        {tabs}
        <h2 className="mb-3 mt-5 text-xs font-semibold uppercase tracking-wider text-mute">{t.rankings.divisions}</h2>
        <ul className="flex flex-col gap-1">
          {keys.map((k) => (
            <li key={k}>
              <Link
                href={href(`/rankings/${k}`)}
                className={`block rounded-md px-3 py-1.5 text-sm ${k === division ? "bg-blood font-semibold text-white" : "text-mute hover:bg-panel hover:text-white"}`}
              >
                {short(k)}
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
