import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { DateBadge, FightLine } from "@/components/FightCard";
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
  const { t, plural } = i18n(locale);
  const [main, ...rest] = e.bouts;
  return (
    <section data-fight-date={e.date} className="border-t border-line">
      <header className="flex items-center gap-3 px-4 pt-4 sm:px-5">
        <DateBadge iso={e.date} locale={locale} />
        <div className="min-w-0">
          <div className="truncate font-semibold">{place(e.place, locale)}</div>
          {e.tv && <div className="text-xs text-mute">{e.tv}</div>}
        </div>
      </header>
      <FightLine b={main} locale={locale} big date={e.date} />
      {rest.length > 0 && (
        <details className="group border-t border-line" open={rest.length <= 2}>
          <summary className="cursor-pointer list-none px-4 py-2 text-xs font-semibold text-mute hover:text-white sm:px-5">
            <span className="group-open:hidden">▸ </span><span className="hidden group-open:inline">▾ </span>
            {plural(t.upcoming.undercard, rest.length)}
          </summary>
          <div className="divide-y divide-line border-t border-line">
            {rest.map((b, i) => <FightLine key={i} b={b} locale={locale} />)}
          </div>
        </details>
      )}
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
      {[...months].map(([m, evs]) => (
        <div key={m} data-fight-month={m} className="space-y-4">
          <h2 className="font-display text-2xl uppercase text-mute">{date(`${m}-01`, { month: "long", year: "numeric" })}</h2>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {evs.map((e) => <Event key={e.date + e.place} e={e} locale={locale} />)}
          </div>
        </div>
      ))}
      <TipsterBoard />
      <p className="text-xs text-mute">
        {t.upcoming.sourceNote}{" "}
        <a href={UPCOMING_SOURCE} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">ESPN</a>
      </p>
    </div>
  );
}
