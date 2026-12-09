/**
 * Data access layer. Builds every fighter, bout and rating from the Wikipedia
 * import (src/data/wiki.json) plus the hand-kept roster metadata (src/data/seed.ts).
 * Pages only talk to this module, so swapping it for Supabase later keeps them as they are.
 */
import { FIGHTERS, ORGANIZATIONS, WEIGHT_CLASSES, type OrgCode, type SeedFighter } from "@/data/seed";
import { WIKI, type WikiBout, type WikiImage } from "@/data/wiki";
import { compareFighters } from "@/lib/compare";
import { divisionName } from "@/lib/divisions";
import { moveUpWeight, rateBout, winProbability, type Method, type RatingState } from "@/lib/rating/glicko2";

export const AS_OF = WIKI.fetchedAt;
export const DATA_SOURCE = WIKI.source;
export { WEIGHT_CLASSES, ORGANIZATIONS };
export type { OrgCode };

const DAY = 86_400_000;
const days = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / DAY;
const monthsAgo = (iso: string, n: number) => {
  const d = new Date(iso);
  d.setUTCMonth(d.getUTCMonth() - n);
  return d.toISOString().slice(0, 10);
};
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();

export type Result = "W" | "L" | "D" | "NC";

export interface RatingPoint {
  date: string;
  rating: number;
  rd: number;
  change: number;
  opponent?: string;
  result?: Result;
  method?: Method;
}

export interface Opponent {
  slug: string | null; // set when the opponent has a CORNER. profile
  name: string;
  wikiUrl: string | null;
  rating: number; // opponent's rating at the time (estimated for untracked opponents)
}

export interface BoutView {
  id: string;
  no: number | null;
  date: string;
  result: Result; // from the perspective of the fighter being viewed
  method: Method;
  round: number | null;
  rounds: number | null;
  time: string | null;
  location: string;
  country: string | null;
  notes: string | null;
  titleFight: boolean;
  opponent: Opponent;
  ratingBefore: number;
  ratingAfter: number;
}

export interface Fighter {
  slug: string;
  name: string;
  nick?: string;
  aliases: string[];
  country: string;
  sex: "M" | "F";
  dob: string | null;
  age: number | null;
  stance: string | null;
  height: number | null;
  reach: number | null;
  division: string;
  titles: OrgCode[];
  record: [w: number, l: number, d: number, ko: number];
  nc: number;
  status: "Active" | "Inactive";
  rating: number;
  rd: number;
  vol: number;
  history: RatingPoint[];
  bouts: BoutView[]; // newest first
  form: Result[]; // last 5, newest first
  koPct: number;
  lastFight: string | null;
  // Wikipedia
  wikiUrl: string | null;
  description: string | null;
  story: string[];
  image: WikiImage | null;
  views: number; // fan-interest signal: avg monthly Wikipedia pageviews
}

const divIndex = (slug: string) => WEIGHT_CLASSES.findIndex((w) => w.slug === slug);

function ageOn(dob: string | null | undefined, on: string) {
  if (!dob) return null;
  const a = new Date(dob);
  const b = new Date(on);
  let y = b.getUTCFullYear() - a.getUTCFullYear();
  if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) y--;
  return y;
}

const METHODS: Method[] = ["KO", "TKO", "RTD", "UD", "SD", "MD", "PTS", "DQ", "TD"];
function toMethod(result: Result, type: string): Method {
  if (result === "NC") return "NC";
  if (result === "D") return "Draw";
  const t = type.toUpperCase().replace(/[^A-Z]/g, "");
  return (METHODS.find((m) => m === t) ?? (t.startsWith("TKO") ? "TKO" : t.startsWith("KO") ? "KO" : "UD")) as Method;
}

const WORLD_TITLE = /\b(WBA|WBC|IBF|WBO)\b[^;]*\btitle/i;
const SECONDARY = /inter-?continental|international|silver|youth|interim|regular|regional|european|commonwealth|british|continental|asia|latino|fecarbox|nabf|nabo|usba|oriental|pan|gold|minor|vacant\s+\w+\s+title/i;
const isWorldTitle = (notes: string | null) => !!notes && notes.split(";").some((n) => WORLD_TITLE.test(n) && !SECONDARY.test(n));

/**
 * Estimated rating of an opponent who has no CORNER. profile. Fixed (not updated),
 * based on how deep into the tracked fighter's career the bout came and what was at stake.
 */
export function stubRating(priorBouts: number, notes: string | null, rounds: number | null) {
  let r = 1300 + 15 * Math.min(priorBouts, 20); // debut ≈ 1300 … 20+ fights in ≈ 1600
  if (rounds !== null && rounds <= 6) r = Math.min(r, 1400);
  if (notes && /title|eliminator/i.test(notes)) r = Math.max(r, 1550);
  if (isWorldTitle(notes)) r = Math.max(r, 1700);
  return r;
}
const STUB_RD = 120;
const START: RatingState = { rating: 1400, rd: 250, vol: 0.06 };

// ───────────────────────────────────────── build (once per build process)
interface Ev {
  date: string;
  a: string; // tracked slug (whose table the row came from)
  b: string | null; // tracked slug or null for an untracked opponent
  bw: WikiBout; // row from A's table
  stub: { name: string; wikiUrl: string | null };
}

function build() {
  const seedBySlug = new Map<string, SeedFighter>(FIGHTERS.map((f) => [f.slug, f]));
  const slugs = [...new Set([...FIGHTERS.map((f) => f.slug), ...Object.keys(WIKI.fighters)])];

  // identify tracked opponents by Wikipedia title or by name
  const byWiki = new Map<string, string>();
  const byName = new Map<string, string>();
  for (const s of slugs) {
    const w = WIKI.fighters[s];
    const sf = seedBySlug.get(s);
    if (w) {
      byWiki.set(w.wiki, s);
      byName.set(fold(w.name), s);
      byName.set(fold(w.wiki.replace(/\s*\(.*\)$/, "")), s);
    }
    if (sf) {
      byName.set(fold(`${sf.first} ${sf.last}`), s);
      for (const al of sf.aliases ?? []) byName.set(fold(al), s);
    }
  }
  const resolve = (b: WikiBout) => (b.opponentWiki && byWiki.get(b.opponentWiki)) || byName.get(fold(b.opponent)) || null;

  // all bouts, de-duplicated when both fighters are tracked
  const events: Ev[] = [];
  const pairDates = new Map<string, string[]>();
  for (const s of slugs) {
    for (const bw of WIKI.fighters[s]?.bouts ?? []) {
      const opp = resolve(bw);
      if (opp === s) continue;
      if (opp) {
        const key = [s, opp].sort().join("|");
        const seen = pairDates.get(key) ?? [];
        if (seen.some((d) => Math.abs(days(d, bw.date)) <= 2)) continue;
        pairDates.set(key, [...seen, bw.date]);
      }
      const wikiUrl = bw.opponentWiki ? `https://en.wikipedia.org/wiki/${encodeURIComponent(bw.opponentWiki.replace(/ /g, "_"))}` : null;
      events.push({ date: bw.date, a: s, b: opp, bw, stub: { name: bw.opponent, wikiUrl } });
    }
  }
  events.sort((x, y) => x.date.localeCompare(y.date) || (x.bw.no ?? 0) - (y.bw.no ?? 0));

  const state = new Map<string, RatingState>();
  const lastDate = new Map<string, string>();
  const lastDiv = new Map<string, string>();
  const count = new Map<string, number>();
  const history = new Map<string, RatingPoint[]>(slugs.map((s) => [s, []]));
  const bouts = new Map<string, BoutView[]>(slugs.map((s) => [s, []]));
  const nameOf = (s: string) => WIKI.fighters[s]?.name ?? (seedBySlug.get(s) ? `${seedBySlug.get(s)!.first} ${seedBySlug.get(s)!.last}` : s);

  const enter = (s: string, date: string, division: string | null) => {
    if (!state.has(s)) {
      state.set(s, { ...START });
      history.get(s)!.push({ date: monthsAgo(date, 1), rating: START.rating, rd: START.rd, change: 0 });
    }
    const prev = lastDiv.get(s);
    if (division && prev && divIndex(division) > divIndex(prev)) state.set(s, moveUpWeight(state.get(s)!));
    if (division) lastDiv.set(s, division);
  };

  for (const ev of events) {
    const { bw } = ev;
    const method = toMethod(bw.result, bw.type);
    enter(ev.a, ev.date, bw.division);
    if (ev.b) enter(ev.b, ev.date, bw.division);

    const A0 = state.get(ev.a)!;
    const priorA = count.get(ev.a) ?? 0;
    const B0: RatingState = ev.b ? state.get(ev.b)! : { rating: stubRating(priorA, bw.notes, bw.rounds), rd: STUB_RD, vol: 0.06 };
    const outcome = bw.result === "W" ? "A" : bw.result === "L" ? "B" : bw.result === "D" ? "Draw" : "NC";
    const out = rateBout({
      a: A0,
      b: B0,
      outcome,
      method,
      daysSinceLastA: lastDate.has(ev.a) ? days(lastDate.get(ev.a)!, ev.date) : 0,
      daysSinceLastB: ev.b && lastDate.has(ev.b) ? days(lastDate.get(ev.b)!, ev.date) : 0,
    });

    const titleFight = isWorldTitle(bw.notes);
    const record = (me: string, oppName: string, oppSlug: string | null, oppWiki: string | null, oppRating: number, before: RatingState, after: RatingState, res: Result) => {
      history.get(me)!.push({ date: ev.date, rating: after.rating, rd: after.rd, change: after.rating - before.rating, opponent: oppName, result: res, method });
      bouts.get(me)!.unshift({
        id: `${ev.date}-${ev.a}-${ev.b ?? fold(ev.stub.name).replace(/ /g, "-")}`,
        no: me === ev.a ? bw.no : null,
        date: ev.date,
        result: res,
        method,
        round: bw.round,
        rounds: bw.rounds,
        time: bw.time,
        location: bw.location,
        country: bw.country,
        notes: bw.notes,
        titleFight,
        opponent: { slug: oppSlug, name: oppName, wikiUrl: oppWiki, rating: oppRating },
        ratingBefore: before.rating,
        ratingAfter: after.rating,
      });
      state.set(me, after);
      lastDate.set(me, ev.date);
      count.set(me, (count.get(me) ?? 0) + 1);
    };

    const flip: Record<Result, Result> = { W: "L", L: "W", D: "D", NC: "NC" };
    const aWiki = WIKI.fighters[ev.a]?.url ?? null;
    if (ev.b) {
      const bWiki = WIKI.fighters[ev.b]?.url ?? null;
      record(ev.a, nameOf(ev.b), ev.b, bWiki, B0.rating, A0, out.a, bw.result);
      record(ev.b, nameOf(ev.a), ev.a, aWiki, A0.rating, B0, out.b, flip[bw.result]);
    } else {
      record(ev.a, ev.stub.name, null, ev.stub.wikiUrl, B0.rating, A0, out.a, bw.result);
    }
  }

  const fighters: Fighter[] = slugs.map((s) => {
    const w = WIKI.fighters[s];
    const sf = seedBySlug.get(s);
    const fb = bouts.get(s)!;
    const st = state.get(s) ?? { rating: sf?.seed ?? 1500, rd: 200, vol: 0.06 };
    const hist = history.get(s)!;
    if (hist.length === 0) hist.push({ date: monthsAgo(AS_OF, 12), rating: st.rating, rd: st.rd, change: 0 });
    hist.push({ date: AS_OF, rating: st.rating, rd: st.rd, change: 0 });

    const wins = fb.filter((b) => b.result === "W");
    const record: Fighter["record"] = fb.length
      ? [wins.length, fb.filter((b) => b.result === "L").length, fb.filter((b) => b.result === "D").length, wins.filter((b) => ["KO", "TKO", "RTD"].includes(b.method)).length]
      : sf?.record ?? [0, 0, 0, 0];
    const lastFight = fb[0]?.date ?? null;
    const titles = (w ? w.titles : (sf?.titles ?? [])).filter((t): t is OrgCode => ORGANIZATIONS.some((o) => o.code === t));

    return {
      slug: s,
      name: w?.name ?? `${sf!.first} ${sf!.last}`,
      nick: sf?.nick ?? w?.nickname,
      aliases: sf?.aliases ?? [],
      country: sf?.country ?? w?.country ?? "",
      sex: w?.sex ?? sf?.sex ?? "M",
      dob: w?.dob ?? sf?.dob ?? null,
      age: ageOn(w?.dob ?? sf?.dob, AS_OF),
      stance: w?.stance ?? sf?.stance ?? null,
      height: w?.heightCm ?? sf?.height ?? null,
      reach: w?.reachCm ?? sf?.reach ?? null,
      division: w?.division ?? sf!.division,
      titles,
      record,
      nc: fb.filter((b) => b.result === "NC").length,
      status: lastFight && days(lastFight, AS_OF) > 548 ? "Inactive" : "Active",
      rating: st.rating,
      rd: st.rd,
      vol: st.vol,
      history: hist,
      bouts: fb,
      form: fb.filter((b) => b.result !== "NC").slice(0, 5).map((b) => b.result),
      koPct: record[0] ? Math.round((record[3] / record[0]) * 100) : 0,
      lastFight,
      wikiUrl: w?.url ?? null,
      description: w?.description ?? null,
      story: (w?.story ?? []).map((p) => p.replace(/,?\s*pronounced\s*;/g, ";").replace(/,?\s*pronounced\s*,?/g, "").replace(/\(\s*[;,]\s*/g, "(").replace(/\s+([;,.])/g, "$1")),
      image: w?.image ?? null,
      views: w?.views ?? 0,
    };
  });

  return { fighters, bySlug: new Map(fighters.map((f) => [f.slug, f])) };
}

const DB = build();

// ───────────────────────────────────────── queries
export const getFighters = () => DB.fighters;
export const getFighter = (slug: string) => DB.bySlug.get(slug) ?? null;

/** Rating of a fighter on a given date (last history point on or before it). */
function ratingAt(f: Fighter, date: string) {
  let r = f.history[0].rating;
  for (const p of f.history) if (p.date <= date) r = p.rating;
  return r;
}

export type RankingKey = string; // weight-class slug | "p4p"

export interface RankingRow {
  rank: number;
  movement: number | null; // + = moved up vs 6 months ago, null = new entry
  fighter: Fighter;
}

function pool(key: RankingKey) {
  const active = DB.fighters.filter((f) => f.status === "Active");
  if (key === "p4p") return active.filter((f) => f.sex === "M");
  return active.filter((f) => f.division === key);
}

export function getRankings(key: RankingKey, limit = 100): RankingRow[] {
  const list = pool(key);
  const now = [...list].sort((a, b) => b.rating - a.rating);
  const past = monthsAgo(AS_OF, 6);
  const before = list
    .filter((f) => f.history[0].date <= past)
    .sort((a, b) => ratingAt(b, past) - ratingAt(a, past))
    .map((f) => f.slug);
  return now.slice(0, limit).map((f, i) => {
    const prev = before.indexOf(f.slug);
    return { rank: i + 1, movement: prev === -1 ? null : prev - i, fighter: f };
  });
}

export function getBiggestMovers(n = 6) {
  const from = monthsAgo(AS_OF, 12);
  return DB.fighters
    .filter((f) => f.status === "Active")
    .map((f) => ({ fighter: f, change: f.rating - ratingAt(f, from) }))
    .filter((x) => Math.abs(x.change) >= 1)
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, n);
}

export function getChampions() {
  return DB.fighters
    .filter((f) => f.titles.length)
    .sort((a, b) => (a.sex === b.sex ? divIndex(b.division) - divIndex(a.division) : a.sex === "M" ? -1 : 1));
}

const haveMet = (a: Fighter, b: Fighter) => a.bouts.some((x) => x.opponent.slug === b.slug);

export type FightTag = "Undisputed on the line" | "Unification" | "Undefeated clash" | "Superfight" | "P4P clash" | "Fan favourite" | "Title fight";

export interface DreamFight {
  id: string;
  division: string;
  a: Fighter;
  b: Fighter;
  pA: number;
  stars: number;
  score: number;
  tags: FightTag[];
}

/**
 * "Most wanted" fights: pairs who have never met, scored by what fans want to see —
 * popularity of BOTH fighters (Wikipedia pageviews), quality (rating), competitiveness,
 * plus bonuses for unifications, undefeated clashes, superfights and P4P clashes.
 * Fighters must be active, same sex, and in the same or an adjacent division.
 */
export function getDreamFights(limit = 18): DreamFight[] {
  const p4pTop = new Set(getRankings("p4p", 10).map((r) => r.fighter.slug));
  const divTop3 = new Set(WEIGHT_CLASSES.flatMap((w) => getRankings(w.slug, 3).map((r) => r.fighter.slug)));
  const active = DB.fighters.filter((f) => f.status === "Active" && f.bouts.length >= 5);
  const undefeated = (f: Fighter) => f.record[1] === 0 && f.record[0] >= 10;
  const pairs: DreamFight[] = [];

  for (let i = 0; i < active.length; i++)
    for (let j = i + 1; j < active.length; j++) {
      let [a, b] = [active[i], active[j]];
      if (a.sex !== b.sex || haveMet(a, b)) continue;
      const gap = Math.abs(divIndex(a.division) - divIndex(b.division));
      if (a.sex === "M" && gap > 1) continue;
      if (b.rating > a.rating) [a, b] = [b, a];
      const same = a.division === b.division;

      const tags: FightTag[] = [];
      const belts = new Set([...a.titles, ...b.titles]);
      const disjoint = a.titles.every((t) => !b.titles.includes(t));
      if (same && a.titles.length && b.titles.length && disjoint) tags.push(belts.size === 4 ? "Undisputed on the line" : "Unification");
      else if (a.titles.length || b.titles.length) tags.push("Title fight");
      if (undefeated(a) && undefeated(b)) tags.push("Undefeated clash");
      if (!same && divTop3.has(a.slug) && divTop3.has(b.slug)) tags.push("Superfight");
      if (p4pTop.has(a.slug) && p4pTop.has(b.slug)) tags.push("P4P clash");

      const pA = winProbability(a, b);
      const geoViews = Math.sqrt(Math.max(a.views, 1) * Math.max(b.views, 1));
      const pop = Math.max(0, (Math.log10(geoViews) - 3.5) / 2); // 10k/mo ≈ .25 · 100k ≈ .75 · 1M ≈ 1.25
      if (pop >= 0.75) tags.push("Fan favourite");
      const quality = Math.max(0, Math.min(1.5, ((a.rating + b.rating) / 2 - 1800) / 300));
      const competitive = 1 - Math.abs(pA - 0.5) * 2;
      const bonus =
        (tags.includes("Undisputed on the line") ? 0.8 : tags.includes("Unification") ? 0.5 : 0) +
        (tags.includes("Undefeated clash") ? 0.3 : 0) +
        (tags.includes("Superfight") ? 0.25 : 0) +
        (tags.includes("P4P clash") ? 0.3 : 0) -
        (same ? 0 : 0.15);
      const score = 1.3 * pop + quality + 0.6 * competitive + bonus;
      const division = same ? divisionName(a.division) : `${divisionName(b.division)} / ${divisionName(a.division)}`;
      pairs.push({ id: `${a.slug}-${b.slug}`, division, a, b, pA, stars: 0, score, tags });
    }

  // greedy pick: best first, each fighter at most twice so the list stays varied
  pairs.sort((x, y) => y.score - x.score);
  const used = new Map<string, number>();
  const out: DreamFight[] = [];
  for (const p of pairs) {
    if ((used.get(p.a.slug) ?? 0) >= 2 || (used.get(p.b.slug) ?? 0) >= 2) continue;
    used.set(p.a.slug, (used.get(p.a.slug) ?? 0) + 1);
    used.set(p.b.slug, (used.get(p.b.slug) ?? 0) + 1);
    out.push(p);
    if (out.length >= limit) break;
  }
  const top = out[0]?.score ?? 1;
  return out.map((p) => ({ ...p, stars: Math.max(1, Math.min(5, Math.round((p.score / top) * 5))) }));
}

export { compareFighters };
export function compare(aSlug: string, bSlug: string) {
  const a = getFighter(aSlug);
  const b = getFighter(bSlug);
  if (!a || !b) return null;
  return compareFighters(a, b);
}

export { divisionName };

/** Lightweight index for the ⌘K palette (sent to the client). */
export function searchIndex() {
  return [
    ...DB.fighters.map((f) => ({
      kind: "fighter" as const,
      href: `/fighters/${f.slug}`,
      label: f.name,
      sub: `${divisionName(f.division)} · ${f.country}`,
      terms: [f.name, f.nick ?? "", ...f.aliases].join(" ").toLowerCase(),
    })),
    ...WEIGHT_CLASSES.map((w) => ({
      kind: "division" as const,
      href: `/rankings/${w.slug}`,
      label: w.name,
      sub: "Rankings",
      terms: w.name.toLowerCase(),
    })),
  ];
}
export type SearchItem = ReturnType<typeof searchIndex>[number];

export const getOrganization = (code: string) => ORGANIZATIONS.find((o) => o.code === code.toUpperCase()) ?? null;

/** Champion of one organization in every division (null = vacant / not tracked). */
export function getOrgChampions(code: OrgCode) {
  return WEIGHT_CLASSES.filter((w) => w.sex === "M")
    .map((w) => ({
      division: w,
      champion: DB.fighters.find((f) => f.division === w.slug && f.titles.includes(code)) ?? null,
    }))
    .reverse();
}

export function getWomenChampions(code: OrgCode) {
  return DB.fighters.filter((f) => f.sex === "F" && f.titles.includes(code));
}
