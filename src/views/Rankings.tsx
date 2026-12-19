import Link from "@/components/Link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { RankingsTable } from "@/components/RankingsTable";
import { DivisionSelect } from "@/components/DivisionSelect";
import { Belts, Card, flag } from "@/components/ui";
import { WEIGHT_CLASSES, getBeltHolders, getRankings, rankingKeys } from "@/lib/data";
import { toRows } from "@/lib/rows";
import { alternates, fmt, i18n, type Locale } from "@/i18n";
import { LOCALE_META } from "@/i18n/config";
import { ShareButton } from "@/components/ShareButton";

const KEYS = rankingKeys();

export const rankingsParams = () => KEYS.map((division) => ({ division }));

export function rankingsMeta(locale: Locale, division: string): Metadata {
  const { t, div } = i18n(locale);
  const title = fmt(t.rankings.metaTitle, { div: div(division) });
  const top = KEYS.includes(division) ? getRankings(division, 5).map((r) => `${r.rank}. ${r.fighter.name}`).join(", ") : "";
  const description = fmt(t.rankings.metaDesc, { list: top });
  const alt = alternates(locale, `/rankings/${division}/`);
  // share card with the top five, one per division for all languages
  const image = { url: `/og/rankings/${division}.png`, width: 1200, height: 630, alt: title };
  return {
    title,
    description,
    alternates: alt,
    openGraph: { siteName: "CORNER.", type: "website", url: alt.canonical, locale: LOCALE_META[locale].intl.replace("-", "_"), title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [{ url: image.url, alt: title }] },
  };
}

export default function Rankings({ locale, division }: { locale: Locale; division: string }) {
  if (!KEYS.includes(division)) notFound();
  const { t, href, div } = i18n(locale);
  const overall = division === "p4p" || division === "women";
  const full = getRankings(division);
  const rows = toRows(full.slice(0, overall ? 30 : 25));
  // belt holders are always named, even when the rating puts them outside the list
  const champs = overall ? [] : getBeltHolders(division);
  const w = WEIGHT_CLASSES.find((x) => x.slug === division);
  // men and women are separate tabs; each lists only its own divisions
  const isWomen = division === "women" || division.startsWith("women-");
  const keys = KEYS.filter((k) => (k === "women" || k.startsWith("women-")) === isWomen);
  // inside the women's tab the "Women's" prefix is implied
  const short = (k: string) => (k === "women" ? div("p4p") : isWomen ? div(k.replace(/^women-/, "")) : div(k));
  const tabs = (
    <div role="tablist" aria-label={t.rankings.title} className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-panel p-1 text-sm font-bold">
      {[
        { key: "p4p", label: t.rankings.men, on: !isWomen },
        { key: "women", label: t.rankings.women, on: isWomen },
      ].map((x) => (
        <Link
          key={x.key}
          href={href(`/rankings/${x.key}`)}
          role="tab"
          aria-selected={x.on}
          className={`rounded-md px-3 py-2 text-center ${x.on ? "bg-canvas font-semibold text-ink" : "text-mute hover:bg-panel-2 hover:text-white"}`}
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
        <h2 className="mb-3 mt-5 text-xs font-semibold text-mute">{t.rankings.divisions}</h2>
        <ul className="flex flex-col gap-1">
          {keys.map((k) => (
            <li key={k}>
              <Link
                href={href(`/rankings/${k}`)}
                className={`block rounded-md px-3 py-1.5 text-sm ${k === division ? "bg-canvas font-semibold text-ink" : "text-mute hover:bg-panel hover:text-white"}`}
              >
                {short(k)}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h1 className="font-display text-4xl uppercase sm:text-5xl">{div(division)}</h1>
          <ShareButton title={fmt(t.rankings.metaTitle, { div: div(division) })} />
        </div>
        <p className="mt-1 text-sm text-mute">
          {w?.limitLb ? `${fmt(t.rankings.limit, { lb: w.limitLb, kg })} · ` : ""}
          {fmt(t.rankings.sub, { n: rows.length })}
        </p>
        {champs.length > 0 && (
          <div className="mt-5 border-t border-mute/30 pt-3">
            <h2 className="text-sm text-mute">{t.rankings.beltHolders}</h2>
            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
              {champs.map((r) => (
                <li key={r.fighter.slug} className="flex items-center gap-2">
                  <Belts titles={r.fighter.titles} undisputed={t.common.undisputed} />
                  <Link href={href(`/fighters/${r.fighter.slug}`)} className="font-semibold hover:text-gold">
                    {flag(r.fighter.country)} {r.fighter.name}
                  </Link>
                  {r.rank && <span className="text-sm text-mute tabular">#{r.rank}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
        <Card className="mt-6">
          <RankingsTable rows={rows} showDivision={division === "p4p" || division === "women"} />
        </Card>
      </div>
    </div>
  );
}
