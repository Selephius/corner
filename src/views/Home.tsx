import Link from "next/link";
import { Avatar, Belts, Card, FormDots, Movement, Stars, flag, record } from "@/components/ui";
import { getBiggestMovers, getChampions, getDreamFights, getLegends, getRankings } from "@/lib/data";
import { DateBadge, FightLine } from "@/components/FightCard";
import { HidePast } from "@/components/HidePast";
import { getUpcoming } from "@/lib/upcoming";
import { i18n, type Locale } from "@/i18n";

export default function Home({ locale }: { locale: Locale }) {
  const { t, href, div } = i18n(locale);
  const p4p = getRankings("p4p", 10);
  const dream = getDreamFights().slice(0, 4);
  const movers = getBiggestMovers(6);
  const legends = getLegends().slice(0, 8);
  // next big cards: the main event of each card with a tracked fighter; a few spare ones in case some pass before the next build
  const upcoming = getUpcoming()
    .filter((e) => (e.bouts[0].a.fighter || e.bouts[0].b.fighter) && (e.bouts[0].title || (e.bouts[0].a.fighter && e.bouts[0].b.fighter)))
    .slice(0, 6);
  const champs = getChampions()
    .filter((f) => f.sex === "M")
    .sort((a, b) => b.titles.length - a.titles.length || b.rating - a.rating)
    .slice(0, 12);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-panel to-ink px-6 py-12 md:px-12">
        <div className="absolute -right-10 -top-10 h-72 w-72 rounded-full bg-blood/20 blur-3xl" />
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blood">{t.home.kicker}</p>
        <h1 className="mt-3 max-w-3xl font-display text-5xl uppercase leading-[0.95] md:text-7xl">
          {t.home.h1a} <span className="rgb-split">{t.home.h1b}</span>
        </h1>
        <p className="mt-4 max-w-xl text-mute">{t.home.intro}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={href("/rankings/p4p")} className="rounded-lg bg-blood px-5 py-2.5 text-sm font-bold uppercase tracking-wider hover:bg-red-500">
            {t.home.ctaP4p}
          </Link>
          <Link href={href("/upcoming")} className="rounded-lg border border-line px-5 py-2.5 text-sm font-bold uppercase tracking-wider hover:border-mute">
            {t.home.ctaUpcoming}
          </Link>
          <Link href={href("/compare")} className="rounded-lg border border-line px-5 py-2.5 text-sm font-bold uppercase tracking-wider hover:border-mute">
            {t.home.ctaH2H}
          </Link>
        </div>
      </section>

      {upcoming.length > 0 && (
        <Card title={t.home.upcoming} href={href("/upcoming")} more={t.common.viewAll}>
          <HidePast />
          <div data-fight-max={4} className="grid gap-px bg-line md:grid-cols-2">
            {upcoming.map((e, i) => (
              <div key={e.date + e.place} data-fight-date={e.date} hidden={i >= 4} className="bg-panel">
                <div className="flex items-center gap-3 px-4 pt-4 sm:px-5">
                  <DateBadge iso={e.date} locale={locale} />
                  <div className="min-w-0 text-sm">
                    <div className="truncate font-semibold">{e.place}</div>
                    {e.tv && <div className="text-xs text-mute">📺 {e.tv}</div>}
                  </div>
                </div>
                <FightLine b={e.bouts[0]} locale={locale} big />
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        <Card title={t.home.p4p} href={href("/rankings/p4p")} more={t.common.viewAll} className="lg:col-span-2">
          <ol>
            {p4p.map(({ rank, movement, fighter: f }) => (
              <li key={f.slug} className="flex items-center gap-4 border-t border-line px-5 py-3 first:border-t-0 hover:bg-panel-2">
                <span className="w-7 font-display text-2xl tabular">{rank}</span>
                <span className="w-10"><Movement m={movement} isNew={t.common.isNew} /></span>
                <Avatar name={f.name} image={f.image?.src} size={40} />
                <Link href={href(`/fighters/${f.slug}`)} className="min-w-0 flex-1 hover:text-blood">
                  <span className="font-semibold">{flag(f.country)} {f.name}</span>
                  <span className="block text-xs text-mute">{div(f.division)} · {record(f.record)}</span>
                </Link>
                <span className="hidden sm:block"><FormDots form={f.form} /></span>
                <span className="w-14 text-right font-display text-xl tabular">{Math.round(f.rating)}</span>
              </li>
            ))}
          </ol>
        </Card>

        <div className="space-y-8">
          <Card title={t.home.movers}>
            <ul>
              {movers.map(({ fighter: f, change }) => (
                <li key={f.slug} className="flex items-center justify-between border-t border-line px-5 py-2.5 first:border-t-0">
                  <Link href={href(`/fighters/${f.slug}`)} className="flex items-center gap-2 hover:text-blood">
                    <Avatar name={f.name} image={f.image?.src} size={28} />
                    <span className="font-medium">{f.name}</span>
                  </Link>
                  <span className={`font-semibold tabular ${change > 0 ? "text-win" : "text-loss"}`}>
                    {change > 0 ? "▲ +" : "▼ "}
                    {Math.round(change)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="border-t border-line px-5 py-2 text-[11px] text-mute">{t.home.moversNote}</p>
          </Card>

          <Card title={t.home.wanted} href={href("/matchups")} more={t.common.viewAll}>
            <ul>
              {dream.map((u) => (
                <li key={u.id} className="border-t border-line first:border-t-0">
                  <Link href={href(`/compare?a=${u.a.slug}&b=${u.b.slug}`)} className="block px-5 py-3 hover:bg-panel-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-mute">
                      <span className="truncate">{u.divisions.map(div).join(" / ")}</span>
                      <Stars n={u.stars} label={t.common.stars.replace("{n}", String(u.stars))} />
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 font-semibold">
                      <Avatar name={u.a.name} image={u.a.image?.src} size={28} />
                      {u.a.name.split(" ").at(-1)} <span className="text-mute">{t.common.vs}</span> {u.b.name.split(" ").at(-1)}
                      <Avatar name={u.b.name} image={u.b.image?.src} size={28} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <Card title={t.home.champions} href={href("/organizations")} more={t.common.viewAll}>
        <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {champs.map((f) => (
            <Link key={f.slug} href={href(`/fighters/${f.slug}`)} className="bg-panel p-4 hover:bg-panel-2">
              <div className="text-xs uppercase tracking-wider text-mute">{div(f.division)}</div>
              <div className="mt-2 flex items-center gap-2 font-semibold">
                <Avatar name={f.name} image={f.image?.src} size={32} />
                <span>{flag(f.country)} {f.name}</span>
              </div>
              <div className="mt-2"><Belts titles={f.titles} undisputed={t.common.undisputed} /></div>
            </Link>
          ))}
        </div>
      </Card>

      {legends.length > 0 && (
        <Card title={t.home.legends} href={href("/legends")} more={t.common.viewAll}>
          <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {legends.map((f) => (
              <Link key={f.slug} href={href(`/fighters/${f.slug}`)} className="flex items-center gap-3 bg-panel p-4 hover:bg-panel-2">
                <Avatar name={f.name} image={f.image?.src} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{flag(f.country)} {f.name}</div>
                  <div className="text-xs text-mute">
                    {f.record[0]}-{f.record[1]}-{f.record[2]} · {f.career.from?.slice(0, 4)}–{f.career.to?.slice(0, 4)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display text-xl text-gold tabular">{Math.round(f.peak.rating)}</div>
                  <div className="text-[10px] uppercase tracking-wider text-mute">{t.common.peak}</div>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
