"use client";
import Link from "@/components/Link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FighterPicker } from "@/components/FighterPicker";
import { RatingChart } from "@/components/RatingChart";
import { Avatar, Card, FormDots, asset, methodLabel, record } from "@/components/ui";
import { HidePast } from "@/components/HidePast";
import { PosterCorner } from "@/components/PosterCorner";
import { PredictionPanel, percent, surname } from "@/components/Prediction";
import { predictFight } from "@/lib/predict";
import { compareFighters } from "@/lib/compare";
import type { Fighter } from "@/lib/data";
import { fmt, type I18n } from "@/i18n";
import { useI18n } from "@/i18n/client";
import { ShareButton } from "@/components/ShareButton";

type F = Omit<Fighter, "story" | "description">;
const cache = new Map<string, Promise<F | null>>();
const load = (slug: string) => {
  if (!cache.has(slug)) cache.set(slug, fetch(asset(`/data/fighters/${slug}.json`)).then((r) => (r.ok ? r.json() : null)).catch(() => null));
  return cache.get(slug)!;
};


type Side = { slug: string; name: string; image: string | null };
/** A fight to open from the empty page: an upcoming bout (with its date) or a fans' dream fight. */
export type Suggestion = { a: Side; b: Side; note: string; date?: string };

/** Measurements shown as bars facing each other; the range sets how long a bar is, `higher` says which end is better. */
type Measure = { label: string; a: number | null; b: number | null; show: (v: number) => string; lo: number; hi: number; higher?: boolean };

function measures(a: F, b: F, { t }: I18n): Measure[] {
  const r = t.compare.rows;
  const cm = (n: number) => fmt(t.common.cm, { n });
  return [
    { label: r.rating, a: Math.round(a.rating), b: Math.round(b.rating), show: String, lo: 1400, hi: 2800 },
    { label: r.ko, a: a.koPct, b: b.koPct, show: (v) => `${v} %`, lo: 0, hi: 100 },
    { label: r.reach, a: a.reach, b: b.reach, show: cm, lo: 150, hi: 220 },
    { label: r.height, a: a.height, b: b.height, show: cm, lo: 150, hi: 210 },
    { label: r.age, a: a.age, b: b.age, show: String, lo: 18, hi: 45, higher: false },
  ];
}

function edge(x: number | null | undefined, y: number | null | undefined, higher = true): "a" | "b" | null {
  if (x == null || y == null || x === y) return null;
  return (x > y) === higher ? "a" : "b";
}

function TapeBar({ m }: { m: Measure }) {
  const better = edge(m.a, m.b, m.higher ?? true);
  const w = (v: number | null) => (v == null ? 0 : 12 + (88 * Math.min(1, Math.max(0, (v - m.lo) / (m.hi - m.lo)))));
  const val = (v: number | null, me: "a" | "b") => (
    <span className={`w-16 shrink-0 font-display text-lg tabular sm:w-20 sm:text-xl ${me === "b" ? "" : "text-right"} ${better === me ? "text-canvas" : "text-mute"}`}>
      {v == null ? "—" : m.show(v)}
    </span>
  );
  return (
    <li className="border-t border-line py-2.5">
      <div className="text-center text-xs text-mute">{m.label}</div>
      <div className="mt-1 grid grid-cols-2 items-center gap-1.5">
        <div className="flex items-center justify-end gap-2">
          {val(m.a, "a")}
          <div className="flex h-2 flex-1 justify-end"><div className={`rounded-l-full bg-blood ${better === "b" ? "opacity-40" : ""}`} style={{ width: `${w(m.a)}%` }} /></div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-2 flex-1"><div className={`rounded-r-full bg-corner-blue ${better === "a" ? "opacity-40" : ""}`} style={{ width: `${w(m.b)}%` }} /></div>
          {val(m.b, "b")}
        </div>
      </div>
    </li>
  );
}

function SuggestionTiles({ title, list, href, vs }: { title: string; list: Suggestion[]; href: I18n["href"]; vs: string }) {
  if (!list.length) return null;
  return (
    <section>
      <h2 className="font-display text-2xl uppercase">{title}</h2>
      <ul className="mt-2 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => (
          <li key={s.a.slug + s.b.slug} data-fight-date={s.date} className="border-t border-line">
            <Link href={href(`/compare?a=${s.a.slug}&b=${s.b.slug}`)} className="group flex items-center gap-3 py-3">
              <Avatar name={s.a.name} image={s.a.image} size={40} className="ring-2 ring-blood" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold group-hover:text-blood">
                  {surname(s.a.name)} <span className="text-mute">{vs}</span> {surname(s.b.name)}
                </span>
                <span className="block truncate text-xs text-mute">{s.note}</span>
              </span>
              <Avatar name={s.b.name} image={s.b.image} size={40} className="ring-2 ring-corner-blue" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const DECISION = ["UD", "SD", "MD", "PTS", "TD", "Draw"];

/** Rounds boxed as a pro (a stoppage counts its last round) and the year of the first pro bout, from the bouts we hold. */
function career(f: Pick<Fighter, "bouts">) {
  const rounds = f.bouts.reduce((n, b) => n + (b.round ?? (DECISION.includes(b.method) ? b.rounds ?? 0 : 0)), 0);
  const first = f.bouts.at(-1)?.date;
  return { rounds: rounds || "—", debut: first ? first.slice(0, 4) : "—" };
}

/** Last five bouts as result chips that also say how each ended: "UD 12", "TKO 2", "NC". */
function FormMethods({ f, right = false, date }: { f: Pick<Fighter, "bouts">; right?: boolean; date: (iso: string) => string }) {
  const last = f.bouts.slice(0, 5);
  if (!last.length) return <span className="text-xs text-mute">—</span>;
  return (
    <span className={`inline-flex flex-wrap gap-1 ${right ? "justify-end" : ""}`}>
      {last.map((b) => {
        const n = DECISION.includes(b.method) ? b.rounds ?? b.round : b.round;
        return (
          <span
            key={b.id}
            title={`${b.opponent.name}, ${date(b.date)}`}
            className={`rounded-sm px-1 py-0.5 font-sans text-[11px] font-bold leading-none whitespace-nowrap ${
              b.result === "W" ? "bg-win text-ink" : b.result === "L" ? "bg-loss text-ink" : b.result === "D" ? "bg-draw text-ink" : "bg-zinc-600 text-white"
            }`}
          >
            {b.method === "NC" || !n ? b.method : `${b.method} ${n}`}
          </span>
        );
      })}
    </span>
  );
}

export function CompareView({ options, upcoming = [], wanted = [], accuracy = null, fixed, pages }: {
  options: { slug: string; name: string }[];
  upcoming?: Suggestion[];
  wanted?: Suggestion[];
  accuracy?: { n: number; pct: number; clearPct: number } | null;
  /** A fight page: the pair is fixed, and a scheduled bout brings its rounds, date and venue into the prediction. */
  fixed?: { a: string; b: string; title: string; rounds?: number | null; date?: string; country?: string | null };
  /** Fights that have their own page (and share card): "<a>-vs-<b>". */
  pages?: string[];
}) {
  const tr = useI18n();
  const { t, href, date, div, stance } = tr;
  const params = useSearchParams();
  const sp = fixed ? { a: fixed.a, b: fixed.b } : { a: params.get("a") ?? undefined, b: params.get("b") ?? undefined };
  const [pair, setPair] = useState<[F, F] | null>(null);
  useEffect(() => {
    let live = true;
    if (!sp.a || !sp.b) return setPair(null);
    Promise.all([load(sp.a), load(sp.b)]).then(([a, b]) => live && setPair(a && b ? [a, b] : null));
    return () => {
      live = false;
    };
  }, [sp.a, sp.b]);
  const data = pair && pair[0].slug === sp.a && pair[1].slug === sp.b ? compareFighters(pair[0], pair[1]) : null;
  const pred = data && data.a.slug !== data.b.slug ? predictFight(data.a, data.b, fixed?.rounds, fixed?.date ? { date: fixed.date, country: fixed.country } : undefined) : null;
  // share the fight page when the pair has one (its own share card), else this address
  const key = sp.a && sp.b ? [`${sp.a}-vs-${sp.b}`, `${sp.b}-vs-${sp.a}`].find((k) => pages?.includes(k)) : undefined;
  const names = data ? { a: data.a.name, b: data.b.name } : null;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h1 className="font-display text-4xl uppercase sm:text-5xl">{fixed ? fixed.title : t.compare.title}</h1>
          <p className="mt-1 text-sm text-mute">{fixed ? t.fight.sub : t.compare.intro}</p>
        </div>
        {names && <ShareButton title={`${names.a} ${t.common.vs} ${names.b}`} path={key ? href(`/fight/${key}/`) : undefined} />}
      </div>
      <FighterPicker options={options} a={sp.a} b={sp.b} />

      {!data && (
        <>
          <HidePast />
          <SuggestionTiles title={t.predict.suggestUpcoming} list={upcoming} href={href} vs={t.common.vs} />
          <SuggestionTiles title={t.predict.suggestWanted} list={wanted} href={href} vs={t.common.vs} />
        </>
      )}

      {data && pred && names && (
        <>
          {/* the pair as a fight poster, its floor split by the win chance */}
          <section className="-mt-4 overflow-hidden rounded-2xl bg-panel">
            <div className="relative grid grid-cols-2">
              <PosterCorner name={data.a.name} image={data.a.image?.src} country={data.a.country} rec={record(data.a.record)} titles={data.a.titles} undisputed={t.common.undisputed} side="red" href={href(`/fighters/${data.a.slug}`)} />
              <PosterCorner name={data.b.name} image={data.b.image?.src} country={data.b.country} rec={record(data.b.record)} titles={data.b.titles} undisputed={t.common.undisputed} side="blue" href={href(`/fighters/${data.b.slug}`)} />
              <span aria-hidden className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 font-display text-2xl text-canvas/80 sm:text-4xl">{t.common.vs}</span>
            </div>
            <div className="flex items-baseline justify-between px-4 pb-1.5 pt-3 sm:px-8">
              <span className="font-display text-2xl tabular">{percent(Math.round(pred.pA * 100), tr.locale)}</span>
              <span className="text-xs text-mute">{t.upcoming.pick}</span>
              <span className="font-display text-2xl tabular">{percent(100 - Math.round(pred.pA * 100), tr.locale)}</span>
            </div>
            <div className="flex h-2">
              <div className="bg-blood" style={{ width: `${pred.pA * 100}%` }} />
              <div className="flex-1 bg-corner-blue" />
            </div>
          </section>

          <PredictionPanel p={pred} names={names} t={t} locale={tr.locale} accuracy={accuracy} />

          <section>
            <h2 className="font-display text-2xl uppercase sm:text-3xl">{t.predict.tape}</h2>
            <ul className="mt-2">
              {measures(data.a, data.b, tr).map((m) => <TapeBar key={m.label} m={m} />)}
              {[
                { label: t.compare.rows.record, a: record(data.a.record), b: record(data.b.record) },
                { label: t.compare.rows.stance, a: stance(data.a.stance), b: stance(data.b.stance) },
                { label: t.compare.rows.division, a: div(data.a.division), b: div(data.b.division) },
                { label: t.compare.rows.rounds, a: career(data.a).rounds, b: career(data.b).rounds },
                { label: t.compare.rows.debut, a: career(data.a).debut, b: career(data.b).debut },
                { label: t.compare.rows.last5, a: <FormMethods f={data.a} right date={date} />, b: <FormMethods f={data.b} date={date} /> },
              ].map((r) => (
                <li key={r.label} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border-t border-line py-2.5 sm:gap-3">
                  <span className="text-right">{r.a}</span>
                  <span className="w-14 text-center text-xs text-mute sm:w-28">{r.label}</span>
                  <span>{r.b}</span>
                </li>
              ))}
            </ul>
          </section>

          <Card title={t.compare.trajectories}>
            <div className="p-4">
              <RatingChart
                height={340}
                series={[
                  { name: data.a.name, color: "#e0313b", points: data.a.history },
                  { name: data.b.name, color: "#2f7beb", points: data.b.history },
                ]}
              />
            </div>
          </Card>

          <div className="grid gap-8 md:grid-cols-2">
            <Card title={t.compare.h2h}>
              {data.h2h.length === 0 ? (
                <p className="px-5 py-6 text-sm text-mute">{t.compare.never}</p>
              ) : (
                <ul>
                  {data.h2h.map((b) => (
                    <li key={b.id} className="border-t border-line px-5 py-3 first:border-t-0">
                      <span className="font-semibold">{b.result === "W" ? data.a.name : b.result === "L" ? data.b.name : b.result === "D" ? t.common.draw : t.common.noContest}</span>
                      <span className="text-mute"> · {methodLabel(b.method, b.round)} · {date(b.date)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card title={t.compare.common}>
              {data.common.length === 0 ? (
                <p className="px-5 py-6 text-sm text-mute">{t.compare.noCommon}</p>
              ) : (
                <ul>
                  {data.common.map((c) => (
                    <li key={c.a.id + c.b.id} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-line px-5 py-3 first:border-t-0 text-sm">
                      <span className="text-right"><FormDots form={[c.a.result]} /> {methodLabel(c.a.method, c.a.round)}</span>
                      <span className="font-semibold">{c.opponent.name}</span>
                      <span><FormDots form={[c.b.result]} /> {methodLabel(c.b.method, c.b.round)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
