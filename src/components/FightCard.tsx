import Link from "@/components/Link";
import { Avatar, Belts, flag, record } from "@/components/ui";
import type { UpcomingBout, UpcomingSide } from "@/lib/upcoming";
import { fmt, i18n, type Locale } from "@/i18n";
import { outcomeLabel, percent } from "@/components/Prediction";
import { predictFight } from "@/lib/predict";
import { PickBar } from "@/components/Account";
import { fightKey } from "@/lib/supabase";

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
/** `date` (the card's date) turns on the fan vote under the model's pick. */
export function FightLine({ b, locale, big = false, flush = false, date }: { b: UpcomingBout; locale: Locale; big?: boolean; flush?: boolean; date?: string }) {
  const { t, href } = i18n(locale);
  const pct = b.pA === null ? null : Math.round(b.pA * 100);
  const fa = b.a.fighter, fb = b.b.fighter;
  // the model's call in a few words, with a link to the full preview on the compare page
  const pred = fa && fb ? predictFight(fa, fb, b.rounds, { date: b.date, country: b.country }) : null;
  const pick = pred && fa && fb ? outcomeLabel(pred.likely, { a: fa.name, b: fb.name }, t) : null;
  const pickLine = pick && fa && fb && (
    <div className={`flex flex-wrap items-baseline gap-x-3 gap-y-1 ${big ? "mt-2 text-sm" : "mt-1 text-xs"}`}>
      <span className="font-semibold">{fmt(t.predict.pick, { text: pick })}{!big && pred && <span className="font-normal text-mute"> ({percent(Math.round(pred.outcomes[pred.likely] * 100), locale)})</span>}</span>
      <Link href={href(`/fight/${fa.slug}-vs-${fb.slug}/`)} className="text-mute underline decoration-line underline-offset-4 hover:text-canvas">
        {t.predict.preview}
      </Link>
    </div>
  );
  return (
    <div className={flush ? (big ? "py-4" : "py-3") : big ? "px-4 py-4 sm:px-5" : "px-4 py-2.5 sm:px-5"}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-mute">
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
            <span className={pct >= 50 ? "text-white" : "text-mute"}>{percent(pct, locale)}</span>
            <span className="text-[11px] font-normal text-mute">{t.upcoming.pick}</span>
            <span className={pct < 50 ? "text-white" : "text-mute"}>{percent(100 - pct, locale)}</span>
          </div>
          <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-line">
            <div className="bg-blood" style={{ width: `${pct}%` }} />
            <div className="ml-auto bg-corner-blue" style={{ width: `${100 - pct}%` }} />
          </div>
        </div>
      )}
      {pickLine}
      {/* one tracked fighter is enough: the result is read later from that fighter's bouts */}
      {date && big && (fa || fb) && <PickBar fightKey={fightKey(date, b.a.name, b.b.name)} a={fa?.name ?? b.a.name} b={fb?.name ?? b.b.name} compact />}
    </div>
  );
}

export function DateBadge({ iso, locale }: { iso: string; locale: Locale }) {
  const { date } = i18n(locale);
  return (
    <div className="w-14 shrink-0 rounded-lg border border-line bg-ink text-center">
      <div className="rounded-t-lg bg-blood py-0.5 text-[10px] font-bold">{date(iso, { month: "short" })}</div>
      <div className="font-display text-2xl leading-8 tabular">{date(iso, { day: "numeric" }).replace(".", "")}</div>
      <div className="pb-0.5 text-[10px] uppercase text-mute">{date(iso, { weekday: "short" })}</div>
    </div>
  );
}
