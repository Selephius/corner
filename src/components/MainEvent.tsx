import { percent } from "@/components/Prediction";
import Link from "@/components/Link";
import { Belts, record } from "@/components/ui";
import { PosterCorner } from "@/components/PosterCorner";
import { stakes } from "@/components/FightCard";
import type { UpcomingEvent, UpcomingSide } from "@/lib/upcoming";
import { place } from "@/lib/places";
import { i18n, type Locale } from "@/i18n";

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

export function MainEvent({ e, locale }: { e: UpcomingEvent; locale: Locale }) {
  const { t, href, date } = i18n(locale);
  const b = e.bouts[0];
  const pct = b.pA === null ? null : Math.round(b.pA * 100);
  const when = date(e.date, { weekday: "long", day: "numeric", month: "long" });
  return (
    <section aria-label={t.home.mainEvent} className="overflow-hidden rounded-2xl bg-panel">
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
          {e.tv && <> · {e.tv}</>}
        </p>
        <p className="flex flex-wrap items-center justify-center gap-2 text-sm">
          {b.title && <Belts titles={b.belts} undisputed={t.common.undisputed} />}
          <span>{stakes(b, locale)}</span>
        </p>
        {b.a.fighter && b.b.fighter && (
          <Link href={href(`/compare?a=${b.a.fighter.slug}&b=${b.b.fighter.slug}`)} className="text-sm font-semibold underline decoration-line underline-offset-4 hover:decoration-canvas">
            {t.home.compareThem}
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
    </section>
  );
}
