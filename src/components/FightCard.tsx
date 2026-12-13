import Link from "@/components/Link";
import { Avatar, Belts, flag, record } from "@/components/ui";
import type { UpcomingBout, UpcomingSide } from "@/lib/upcoming";
import { fmt, i18n, type Locale } from "@/i18n";

function Side({ s, locale, right = false, big }: { s: UpcomingSide; locale: Locale; right?: boolean; big: boolean }) {
  const { t, href } = i18n(locale);
  const f = s.fighter;
  const tba = /^tba$/i.test(s.name);
  const name = tba ? t.upcoming.tba : f?.name ?? s.name;
  const size = big ? 48 : 32;
  const body = (
    <>
      <Avatar name={name} image={f?.image?.src} size={size} className="shrink-0" />
      <span className={`min-w-0 ${big ? "max-sm:text-center" : ""} ${right ? "sm:text-right" : ""} ${right && !big ? "text-right" : ""}`}>
        <span className={`block font-semibold leading-tight ${big ? "text-base sm:text-lg" : "text-sm"}`}>
          {f && flag(f.country)} {name}
        </span>
        {f && (
          <span className="block text-xs text-mute tabular">
            {record(f.record)}
            {big && f.titles.length > 0 && <span className="ml-1.5 hidden align-middle sm:inline-block"><Belts titles={f.titles} undisputed={t.common.undisputed} /></span>}
          </span>
        )}
      </span>
    </>
  );
  const cls = `flex min-w-0 flex-1 items-center gap-2 sm:gap-3 ${big ? "max-sm:flex-col" : ""} ${right ? (big ? "sm:flex-row-reverse" : "flex-row-reverse") : ""}`;
  return f ? (
    <Link href={href(`/fighters/${f.slug}`)} className={`${cls} hover:text-blood`}>{body}</Link>
  ) : (
    <span className={`${cls} ${tba ? "text-mute" : ""}`}>{body}</span>
  );
}

/** What is at stake, in the page language: "WBC interim · Middleweight · 12 rounds". */
export function stakes(b: UpcomingBout, locale: Locale) {
  const { t, div } = i18n(locale);
  const parts: string[] = [];
  if (b.title) parts.push(b.vacant ? t.upcoming.vacant : b.interim ? t.upcoming.interim : t.upcoming.worldTitle);
  if (b.division) parts.push(div(b.division));
  if (b.rounds) parts.push(fmt(t.upcoming.rounds, { n: b.rounds }));
  return parts.join(" · ");
}

/** One bout: both fighters, belts on the line and the rating model's pick. */
export function FightLine({ b, locale, big = false }: { b: UpcomingBout; locale: Locale; big?: boolean }) {
  const { t } = i18n(locale);
  const pct = b.pA === null ? null : Math.round(b.pA * 100);
  return (
    <div className={big ? "px-4 py-4 sm:px-5" : "px-4 py-2.5 sm:px-5"}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] uppercase tracking-wider text-mute">
        {b.title && <Belts titles={b.belts} undisputed={t.common.undisputed} />}
        <span>{stakes(b, locale)}</span>
      </div>
      <div className="mt-2 flex items-center gap-2 sm:gap-4">
        <Side s={b.a} locale={locale} big={big} />
        <span className="shrink-0 font-display text-sm uppercase text-mute">{t.common.vs}</span>
        <Side s={b.b} locale={locale} big={big} right />
      </div>
      {pct !== null && big && (
        <div className="mt-3" title={t.upcoming.pickNote}>
          <div className="flex justify-between text-xs font-semibold tabular">
            <span className={pct >= 50 ? "text-white" : "text-mute"}>{pct} %</span>
            <span className="text-[10px] font-normal uppercase tracking-wider text-mute">{t.upcoming.pick}</span>
            <span className={pct < 50 ? "text-white" : "text-mute"}>{100 - pct} %</span>
          </div>
          <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-line">
            <div className="bg-blood" style={{ width: `${pct}%` }} />
            <div className="ml-auto bg-sky-500" style={{ width: `${100 - pct}%` }} />
          </div>
        </div>
      )}
      {pct !== null && !big && (
        <div className="mt-1 text-[11px] text-mute tabular">
          {t.upcoming.pick}: {pct >= 50 ? `${b.a.fighter!.name.split(" ").at(-1)} ${pct} %` : `${b.b.fighter!.name.split(" ").at(-1)} ${100 - pct} %`}
        </div>
      )}
    </div>
  );
}

export function DateBadge({ iso, locale }: { iso: string; locale: Locale }) {
  const { date } = i18n(locale);
  return (
    <div className="w-14 shrink-0 rounded-lg border border-line bg-ink text-center">
      <div className="rounded-t-lg bg-blood py-0.5 text-[10px] font-bold uppercase tracking-wider">{date(iso, { month: "short" })}</div>
      <div className="font-display text-2xl leading-8 tabular">{date(iso, { day: "numeric" }).replace(".", "")}</div>
      <div className="pb-0.5 text-[10px] uppercase text-mute">{date(iso, { weekday: "short" })}</div>
    </div>
  );
}
