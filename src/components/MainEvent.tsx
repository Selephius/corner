import { tvName } from "@/lib/notes";
import { percent } from "@/components/Prediction";
import Link from "@/components/Link";
import { Belts, record } from "@/components/ui";
import { PosterCorner } from "@/components/PosterCorner";
import { stakes } from "@/components/FightCard";
import type { UpcomingEvent, UpcomingSide } from "@/lib/upcoming";
import { place } from "@/lib/places";
import { i18n, type Locale } from "@/i18n";
import { DaysUntil } from "@/components/DaysUntil";
import { PickBar } from "@/components/Account";
import { fightKey } from "@/lib/supabase";

/**
 * The home page opens like a fight poster: both fighters face each other from their corners,
 * and the bottom edge of the poster is split red / blue by the rating model's win chance.
 */

function Corner({ s, side, locale }: { s: UpcomingSide; side: "red" | "blue"; locale: Locale }) {
  const { t, href } = i18n(locale);
  const f = s.fighter;
  return (
    <PosterCorner
      name={f?.name ?? s.name}
      image={f?.image?.src}
      country={f?.country}
      rec={f ? record(f.record) : null}
      titles={f?.titles}
      undisputed={t.common.undisputed}
      side={side}
      href={f ? href(`/fighters/${f.slug}`) : undefined}
    />
  );
}

export function MainEvent({ e, locale, featured = false }: { e: UpcomingEvent; locale: Locale; featured?: boolean }) {
  const { t, href, date } = i18n(locale);
  const b = e.bouts[0];
  const pct = b.pA === null ? null : Math.round(b.pA * 100);
  const when = date(e.date, { weekday: "long", day: "numeric", month: "long" });
  return (
    <section aria-label={featured ? t.home.featured : t.home.mainEvent} className="overflow-hidden rounded-2xl bg-panel">
      {/* a fight pushed by the owner (FEATURED_FIGHT in site.ts): named and counted down above the poster */}
      {featured && (
        <div className="flex items-baseline justify-between gap-3 border-b border-gold/40 px-4 py-2 sm:px-8">
          <span className="font-display text-lg uppercase text-gold sm:text-xl">{t.home.featured}</span>
          <DaysUntil iso={e.date} className="text-sm text-gold" />
        </div>
      )}
      <div className="relative grid grid-cols-2">
        <Corner s={b.a} side="red" locale={locale} />
        <Corner s={b.b} side="blue" locale={locale} />
        <span aria-hidden className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 font-display text-2xl text-canvas/80 sm:text-4xl">
          {t.common.vs}
        </span>
      </div>

      <div className="flex flex-col items-center gap-1.5 px-4 py-3 text-center sm:px-8 lg:flex-row lg:flex-wrap lg:justify-center lg:gap-x-5">
        <p className="font-display text-xl uppercase leading-none sm:text-2xl">{when}</p>
        <p className="text-sm text-mute">
          {place(e.place, locale)}
          {e.tv && <> · {tvName(e.tv, locale)}</>}
        </p>
        <p className="flex flex-wrap items-center justify-center gap-2 text-sm">
          {b.title && <Belts titles={b.belts} undisputed={t.common.undisputed} />}
          <span>{stakes(b, locale)}</span>
        </p>
        {b.a.fighter && b.b.fighter && (
          <Link href={href(`/fight/${b.a.fighter.slug}-vs-${b.b.fighter.slug}/`)} className="text-sm font-semibold underline decoration-line underline-offset-4 hover:decoration-canvas">
            {featured ? t.home.featuredCta : t.home.compareThem}
          </Link>
        )}
      </div>

      {/* the poster's floor: red corner's share against blue corner's */}
      {pct !== null && (
        <div title={t.upcoming.pickNote}>
          <div className="flex items-baseline justify-between px-4 pb-1.5 text-sm tabular sm:px-8">
            <span className="font-display text-xl">{percent(pct, locale)}</span>
            <span className="text-xs text-mute">{t.upcoming.pick}</span>
            <span className="font-display text-xl">{percent(100 - pct, locale)}</span>
          </div>
          <div className="flex h-2">
            <div className="bg-blood" style={{ width: `${pct}%` }} />
            <div className="flex-1 bg-corner-blue" />
          </div>
        </div>
      )}
      {/* the fan vote right on the poster (signed-in visitors only) */}
      {featured && (
        <div className="px-4 pb-4 sm:px-8">
          <PickBar fightKey={fightKey(e.date, b.a.name, b.b.name)} a={b.a.fighter?.name ?? b.a.name} b={b.b.fighter?.name ?? b.b.name} />
        </div>
      )}
    </section>
  );
}
