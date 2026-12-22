import { tvName } from "@/lib/notes";
import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { FightLine } from "@/components/FightCard";
import { surname } from "@/components/Prediction";
import { DaysUntil } from "@/components/DaysUntil";
import { HidePast } from "@/components/HidePast";
import { TipsterBoard } from "@/components/TipsterBoard";
import { UPCOMING_SOURCE, getUpcoming, type UpcomingEvent } from "@/lib/upcoming";
import { place } from "@/lib/places";
import { alternates, i18n, type Locale } from "@/i18n";

export function upcomingMeta(locale: Locale): Metadata {
  const { t } = i18n(locale);
  return { title: t.upcoming.title, description: t.upcoming.metaDesc, alternates: alternates(locale, "/upcoming/") };
}

function Event({ e, locale }: { e: UpcomingEvent; locale: Locale }) {
  const { t, plural, date } = i18n(locale);
  const [main, ...rest] = e.bouts;
  // main bout with at least one rated fighter (and no TBA) gets the big layout and the fan vote; the odds bar needs both
  const tba = (n: string) => /^tba$/i.test(n);
  const big = (!!main.a.fighter || !!main.b.fighter) && !tba(main.a.name) && !tba(main.b.name);
  return (
    <section id={`e-${e.date}-${e.bouts[0].a.name.replace(/\W+/g, "-")}`} data-fight-date={e.date} className="scroll-mt-24 grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 border-t border-line pt-4 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-x-6">
      {/* the date rail: the night itself is what people plan around */}
      <div className="text-center sm:text-left">
        <div className="font-display text-4xl leading-none tabular sm:text-6xl">{date(e.date, { day: "numeric" }).replace(".", "")}</div>
        <div className="mt-1 text-xs text-mute sm:text-sm">{date(e.date, { weekday: "short" })}</div>
        <DaysUntil iso={e.date} className="mt-1 block text-[11px] leading-tight text-gold sm:text-xs" />
      </div>
      <div className="min-w-0 pb-4">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h3 className="font-semibold">{place(e.place, locale)}</h3>
          {e.tv && <span className="text-sm text-mute">{tvName(e.tv, locale)}</span>}
        </div>
        <FightLine b={main} locale={locale} big={big} flush date={e.date} />
        {rest.length > 0 && (
          <details className="group border-t border-line" open={rest.length <= 2}>
            <summary className="cursor-pointer list-none py-2 text-sm text-mute hover:text-white">
              <span className="group-open:hidden">▸ </span><span className="hidden group-open:inline">▾ </span>
              {plural(t.upcoming.undercard, rest.length)}
            </summary>
            <div className="divide-y divide-line border-t border-line">
              {rest.map((b, i) => <FightLine key={i} b={b} locale={locale} flush />)}
            </div>
          </details>
        )}
      </div>
    </section>
  );
}

export default function Upcoming({ locale }: { locale: Locale }) {
  const { t, date } = i18n(locale);
  const events = getUpcoming();
  const months = new Map<string, UpcomingEvent[]>();
  for (const e of events) months.set(e.date.slice(0, 7), [...(months.get(e.date.slice(0, 7)) ?? []), e]);
  return (
    <div className="space-y-8">
      <HidePast />
      <header>
        <h1 className="font-display text-4xl uppercase md:text-5xl">{t.upcoming.title}</h1>
        <p className="mt-2 max-w-2xl text-mute">{t.upcoming.intro}</p>
      </header>
      {events.length === 0 && <Card><p className="p-5 text-mute">{t.upcoming.none}</p></Card>}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-8">
          {[...months].map(([m, evs]) => (
            <div key={m} data-fight-month={m} className="space-y-3">
              <h2 className="font-display text-2xl uppercase text-mute">{date(`${m}-01`, { month: "long", year: "numeric" })}</h2>
              <div>
                {evs.map((e) => <Event key={e.date + e.place} e={e} locale={locale} />)}
              </div>
            </div>
          ))}
        </div>
        {/* on wide screens: every card at a glance, a click jumps to it */}
        {events.length > 0 && (
          <aside className="hidden lg:block">
            <nav aria-label={t.upcoming.overview} className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto border-t border-line pt-3">
              <h2 className="text-sm text-mute">{t.upcoming.overview}</h2>
              <ol className="mt-2 space-y-0.5">
                {events.map((e) => {
                  const b = e.bouts[0];
                  return (
                    <li key={e.date + e.place} data-fight-date={e.date}>
                      <a href={`#e-${e.date}-${b.a.name.replace(/\W+/g, "-")}`} className="flex items-baseline gap-3 rounded px-2 py-1.5 text-sm hover:bg-panel-2">
                        <span className="w-12 shrink-0 text-mute tabular">{date(e.date, { day: "numeric", month: "numeric" })}</span>
                        <span className="min-w-0 truncate">
                          {b.title && <span className="mr-1 text-gold">★</span>}
                          {surname(b.a.fighter?.name ?? b.a.name)} {t.common.vs} {/^tba$/i.test(b.b.name) ? t.upcoming.tba : surname(b.b.fighter?.name ?? b.b.name)}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </aside>
        )}
      </div>
      <TipsterBoard />
      <p className="text-xs text-mute">
        {t.upcoming.sourceNote}{" "}
        <a href={UPCOMING_SOURCE} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">ESPN</a>
      </p>
    </div>
  );
}
