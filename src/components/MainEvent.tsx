import Link from "@/components/Link";
import { Belts, asset, flag, record } from "@/components/ui";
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
  const name = f?.name ?? s.name;
  const parts = name.split(" ");
  const last = parts.length > 1 ? parts.slice(-1)[0] : name;
  const first = parts.length > 1 ? parts.slice(0, -1).join(" ") : "";
  const red = side === "red";
  const body = (
    <>
      {f?.image?.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={asset(f.image.src)}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover object-top [mask-image:linear-gradient(to_bottom,black_45%,transparent_92%)] lg:w-[46%] ${red ? "lg:[mask-image:linear-gradient(to_right,black_55%,transparent)]" : "lg:left-auto lg:right-0 lg:[mask-image:linear-gradient(to_left,black_55%,transparent)]"}`}
        />
      ) : (
        // no free photo of this fighter: their initial stands in, like a poster printed without a picture
        <span aria-hidden className={`absolute top-2 font-display text-[8rem] leading-none text-canvas/[0.06] sm:text-[12rem] ${red ? "left-4" : "right-4"}`}>
          {last[0]}
        </span>
      )}
      {/* the corner's colour rises from the floor of the poster */}
      <div className={`absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t ${red ? "from-blood/35" : "from-corner-blue/35"} to-transparent`} />
      <div className={`relative flex h-full flex-col justify-end p-4 sm:p-5 md:px-8 md:py-6 ${red ? "items-start text-left lg:items-end lg:pr-16 lg:text-right" : "items-end text-right lg:items-start lg:pl-16 lg:text-left"}`}>
        {first && <span className="text-sm font-semibold sm:text-lg">{first}</span>}
        <span className="font-display text-3xl uppercase leading-[0.9] [overflow-wrap:anywhere] sm:text-5xl lg:text-6xl">{last}</span>
        {f && (
          <span className={`mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm tabular ${red ? "lg:justify-end" : "justify-end lg:justify-start"}`}>
            {flag(f.country)} {record(f.record)}
            {f.titles.length > 0 && <span className="hidden sm:inline-block"><Belts titles={f.titles} undisputed={t.common.undisputed} /></span>}
          </span>
        )}
      </div>
    </>
  );
  const cls = "group relative block min-h-[13rem] overflow-hidden sm:min-h-[16rem] lg:min-h-[18rem]";
  return f ? <Link href={href(`/fighters/${f.slug}`)} className={cls} aria-label={name}>{body}</Link> : <div className={cls}>{body}</div>;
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
            <span className="font-display text-xl">{pct} %</span>
            <span className="text-xs text-mute">{t.upcoming.pick}</span>
            <span className="font-display text-xl">{100 - pct} %</span>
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
