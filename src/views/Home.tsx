import { tvName } from "@/lib/notes";
import Link from "@/components/Link";
import { Avatar, Belts, FormDots, Movement, Stars, flag, record } from "@/components/ui";
import { getChampions, getDreamFights, getRankings } from "@/lib/data";
import { DateBadge, FightLine } from "@/components/FightCard";
import { HidePast } from "@/components/HidePast";
import { MainEvent } from "@/components/MainEvent";
import { getUpcoming } from "@/lib/upcoming";
import { place } from "@/lib/places";
import { i18n, type Locale } from "@/i18n";
import { FEATURED_FIGHT } from "@/lib/site";

export default function Home({ locale }: { locale: Locale }) {
  const { t, href, div } = i18n(locale);
  const p4p = getRankings("p4p", 5);
  const dream = getDreamFights().slice(0, 2);
  // next big cards: the main event of each card with a tracked fighter; a few spare ones in case some pass before the next build
  const upcoming = getUpcoming()
    .filter((e) => (e.bouts[0].a.fighter || e.bouts[0].b.fighter) && (e.bouts[0].title || (e.bouts[0].a.fighter && e.bouts[0].b.fighter)))
    .slice(0, 6);
  const champs = getChampions()
    .filter((f) => f.sex === "M")
    .sort((a, b) => b.titles.length - a.titles.length || b.rating - a.rating)
    .slice(0, 8);

  // the poster: the next main event with both fighters rated, photos preferred; spares follow in case it passes before the next build
  const posterPool = upcoming.filter((e) => e.bouts[0].a.fighter && e.bouts[0].b.fighter);
  const withPhotos = posterPool.filter((e) => e.bouts[0].a.fighter?.image && e.bouts[0].b.fighter?.image);
  const next = (withPhotos.length ? withPhotos : posterPool).slice(0, 3);
  // a fight the owner wants to push goes on the poster first; once it is over (HidePast) the next main event shows
  const pair = (e: (typeof upcoming)[number]) => [e.bouts[0].a.fighter?.slug, e.bouts[0].b.fighter?.slug].sort().join("|");
  const ff = FEATURED_FIGHT;
  const featured = ff ? getUpcoming().find((e) => e.date === ff.date && pair(e) === [ff.a, ff.b].sort().join("|")) : undefined;
  const posters = featured ? [featured, ...next.filter((e) => e !== featured)] : next;
  // the fight on the poster is not repeated in the list below it
  const list = upcoming.filter((e) => e !== posters[0]);

  return (
    <div className="space-y-14">
      <HidePast />
      <header className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between md:gap-10">
        <h1 className="font-display text-4xl uppercase leading-[0.95] sm:text-5xl">
          {t.home.h1a} {t.home.h1b}
        </h1>
        <p className="max-w-md text-mute md:text-right">{t.home.intro}</p>
      </header>

      {posters.length > 0 && (
        <div data-fight-max={1} className="-mt-6">
          {posters.map((e, i) => (
            <div key={e.date + e.place} hidden={i > 0} data-fight-date={e.date}>
              <MainEvent e={e} locale={locale} featured={e === featured} />
            </div>
          ))}
        </div>
      )}

      {list.length > 0 && (
        <Section title={t.home.upcoming} href={href("/upcoming")} more={t.common.viewAll}>
          <div data-fight-max={4} className="grid gap-x-10 md:grid-cols-2">
            {list.map((e, i) => (
              <div key={e.date + e.place} data-fight-date={e.date} hidden={i >= 4} className="border-t border-line py-2">
                <div className="flex items-center gap-3 pt-3">
                  <DateBadge iso={e.date} locale={locale} />
                  <div className="min-w-0 text-sm">
                    <div className="truncate font-semibold">{place(e.place, locale)}</div>
                    {e.tv && <div className="text-xs text-mute">{tvName(e.tv, locale)}</div>}
                  </div>
                </div>
                <FightLine b={e.bouts[0]} locale={locale} big flush date={e.date} />
              </div>
            ))}
          </div>
        </Section>
      )}

      <div className="grid gap-14 lg:grid-cols-3 lg:gap-10">
        <Section title={t.home.p4p} href={href("/rankings/p4p")} more={t.common.viewAll} className="lg:col-span-2">
          <ol>
            {p4p.map(({ rank, movement, fighter: f }) => (
              <li key={f.slug} className="flex items-center gap-3 border-t border-line py-3 sm:gap-4">
                <span className="w-6 font-display text-2xl tabular sm:w-8 sm:text-3xl">{rank}</span>
                <span className="hidden w-10 sm:block"><Movement m={movement} isNew={t.common.isNew} /></span>
                <Avatar name={f.name} image={f.image?.src} size={40} />
                <Link href={href(`/fighters/${f.slug}`)} className="min-w-0 flex-1 hover:text-blood">
                  <span className="block truncate font-semibold">{flag(f.country)} {f.name}</span>
                  <span className="block truncate text-xs text-mute">{div(f.division)}, {record(f.record)}</span>
                </Link>
                <span className="hidden sm:block"><FormDots form={f.form} /></span>
                <span className="w-12 text-right font-display text-xl tabular sm:w-16 sm:text-2xl">{Math.round(f.rating)}</span>
              </li>
            ))}
          </ol>
        </Section>

        <Section title={t.home.wanted} href={href("/matchups")} more={t.common.viewAll}>
          <ul>
            {dream.map((u) => (
              <li key={u.id} className="border-t border-line">
                <Link href={href(`/compare?a=${u.a.slug}&b=${u.b.slug}`)} className="block py-3 hover:text-blood">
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
        </Section>
      </div>

      <Section title={t.home.champions} href={href("/organizations")} more={t.common.viewAll}>
        <div className="grid grid-cols-2 gap-x-6 lg:grid-cols-4">
          {champs.map((f) => (
            <Link key={f.slug} href={href(`/fighters/${f.slug}`)} className="group min-w-0 border-t border-line py-4">
              <div className="truncate text-xs text-mute">{div(f.division)}</div>
              <div className="mt-2 flex min-w-0 items-center gap-2 text-sm font-semibold group-hover:text-blood sm:text-base">
                <Avatar name={f.name} image={f.image?.src} size={32} className="shrink-0" />
                <span className="min-w-0 leading-tight">{flag(f.country)} {f.name}</span>
              </div>
              <div className="mt-2"><Belts titles={f.titles} undisputed={t.common.undisputed} /></div>
            </Link>
          ))}
        </div>
      </Section>
    </div>
  );
}

/** A home-page block without a box: the title and its link sit on the page, rows are divided by hairlines. */
function Section({ title, href, more, className = "", children }: { title: string; href: string; more: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={className}>
      <header className="mb-1 flex items-baseline justify-between gap-4">
        <h2 className="font-display text-2xl uppercase sm:text-3xl">{title}</h2>
        <Link href={href} className="shrink-0 text-sm text-mute underline decoration-line underline-offset-4 hover:text-canvas">
          {more}
        </Link>
      </header>
      {children}
    </section>
  );
}
