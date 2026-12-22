/**
 * Data access layer. Builds every fighter, bout and rating from the Wikipedia
 * import (src/data/wiki.json) plus the hand-kept roster metadata (src/data/seed.ts).
 * Pages only talk to this module, so swapping it for Supabase later keeps them as they are.
 */
import { FIGHTERS, ORGANIZATIONS, WEIGHT_CLASSES, type OrgCode, type SeedFighter } from "@/data/seed";
import { WIKI, type WikiBout, type WikiImage } from "@/data/wiki";
import CORRECTIONS from "@/data/corrections.json";
import { compareFighters } from "@/lib/compare";
import { divisionName } from "@/lib/divisions";
import { REGIONAL_HOLDERS, type RegionalCode } from "@/data/regional";
import { inflateRd, moveUpWeight, rateBout, winProbability, type Method, type RatingState } from "@/lib/rating/glicko2";
import { RATING } from "@/lib/rating/params";
import { edge, matchupEdge } from "@/lib/rating/edge";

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
  /** European (EBU), British and Commonwealth titles currently held */
  regional: RegionalCode[];
  record: [w: number, l: number, d: number, ko: number];
  nc: number;
  status: "Active" | "Inactive" | "Retired";
  legend: boolean;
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
  views: number; // avg monthly Wikipedia pageviews (0 = unknown)
  articleBytes: number;
  peak: { rating: number; date: string };
  career: { from: string | null; to: string | null };
  bigWins: BoutView[]; // best wins by opponent strength, best first
  titlesWon: { date: string; title: string; opponent: string }[]; // major titles won, oldest first
  fame: number; // 0..1 percentile of fan interest among tracked fighters (pageviews, else article size)
}

/** Wikipedia's first sentences say "is an American former professional boxer" once a career has ended. */
function retiredPerWikipedia(story: string[] | undefined) {
  const lead = (story?.[0] ?? "").split(/(?<=[a-z0-9)])\.\s/).slice(0, 2).join(" ");
  return /\bis an? [^.]*?\bformer (professional )?boxer\b/i.test(lead);
}

const divIndex = (slug: string) => WEIGHT_CLASSES.findIndex((w) => w.slug === slug.replace(/^women-/, ""));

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
const SECONDARY = /inter-?continental|international|silver|youth|interim|regular|regional|european|commonwealth|british|continental|asia|latino|fecarbox|fede\w*|global|africa|african|oceania|australasian|mediterranean|baltic|francophone|usnbc|caribbean|americas|nabf|nabo|usba|oriental|pan|gold|minor|vacant\s+\w+\s+title/i;
const isWorldTitle = (notes: string | null) => !!notes && notes.split(";").some((n) => WORLD_TITLE.test(n) && !SECONDARY.test(n));

/**
 * European (EBU), British (Lonsdale) and Commonwealth titles mentioned in bout notes.
 * Lesser belts that borrow the name ("WBO European", "IBF European", "European Union", "WBC Silver") don't count.
 */
/** Facts fans corrected and a moderator approved (src/data/corrections.json), checked again here: the newest one wins. */
const FIXES = new Map<string, Partial<{ height: number; reach: number; country: string; dob: string; stance: string }>>();
for (const c of CORRECTIONS.items as { kind: string; fighter_slug: string | null; payload: { field?: string; value?: string } }[]) {
  if (c.kind !== "fact" || !c.fighter_slug) continue;
  const { field, value } = c.payload;
  if (!field || !value) continue;
  const cur = FIXES.get(c.fighter_slug) ?? {};
  const n = Number(value);
  if ((field === "height" || field === "reach") && n >= 100 && n <= 260) cur[field] = Math.round(n);
  else if (field === "country" && /^[A-Za-z]{2}$/.test(value)) cur.country = value.toUpperCase();
  else if (field === "dob" && /^\d{4}-\d{2}-\d{2}$/.test(value)) cur.dob = value;
  else if (field === "stance" && /^(Orthodox|Southpaw|Switch)$/.test(value)) cur.stance = value;
  FIXES.set(c.fighter_slug, cur);
}
const factFixes = (slug: string) => FIXES.get(slug) ?? {};

export function regionalTitles(notes: string | null): RegionalCode[] {
  if (!notes || !/title/i.test(notes)) return [];
  const s = notes.replace(/\b(WBO|WBC|IBF|WBA|IBO|WBF|WBU|IBA|GBU)\s+(European|British|Commonwealth)\b/gi, "").replace(/European Union/gi, "");
  const out: RegionalCode[] = [];
  if (/\bEuropean\b|\bEBU\b/i.test(s)) out.push("EBU");
  if (/\bBritish\b|\bLonsdale\b/i.test(s) && !/\bBritish (Masters|Central Area|Southern Area)\b/i.test(s)) out.push("BRITISH");
  if (/\bCommonwealth\b/i.test(s)) out.push("COMMONWEALTH");
  return out;
}

/**
 * Estimated rating of an opponent who has no CORNER. profile. Fixed (not updated),
 * based on how deep into the tracked fighter's career the bout came and what was at stake.
 */
export function stubRating(priorBouts: number, notes: string | null, rounds: number | null) {
  let r = 1300 + 15 * Math.min(priorBouts, 20); // debut ≈ 1300 … 20+ fights in ≈ 1600
  if (rounds !== null && rounds <= 6) r = Math.min(r, 1400);
  if (notes && /title|eliminator/i.test(notes)) r = Math.max(r, 1550);
  if (regionalTitles(notes).length) r = Math.max(r, 1600);
  if (isWorldTitle(notes)) r = Math.max(r, 1700);
  return r;
}
// reserved / historic ISO codes that have no flag
const LEGACY_CODES: Record<string, string> = { UK: "GB", FX: "FR", YU: "RS", SU: "RU", CS: "RS", DD: "DE" };

// Major titles: the four bodies plus the historic ones legends won before / alongside them.
const MAJOR_TITLE = /\b(WBA|WBC|IBF|WBO|NBA|NYSAC|The Ring|world|undisputed|lineal)\b/i;
const MINOR_TITLE = /inter-?continental|international|silver|youth|interim|regular|regional|european|commonwealth|british|continental|asia|latino|fecarbox|nabf|nabo|usba|oriental|pan[ -]?am|gold|minor|olympic|state|national/i;
function titleWon(notes: string | null): string | null {
  if (!notes) return null;
  for (const part of notes.split(/;|\.\s/)) {
    const m = part.match(/\bwon\b[^;]*?\btitles?\b/i);
    if (m && MAJOR_TITLE.test(m[0]) && !MINOR_TITLE.test(m[0])) {
      const t = m[0].replace(/^won\s+(the\s+)?/i, "");
      return t.charAt(0).toUpperCase() + t.slice(1);
    }
  }
  return null;
}
/** Women without a belt-based division: use the division of their most recent bout. */
function womenDivision(division: string, bouts: BoutView[]) {
  if (division !== "women") return division;
  const notes = bouts.find((b) => b.notes && divisionOf(b.notes))?.notes;
  return notes ? `women-${divisionOf(notes)}` : division;
}
const DIV_NAMES: [RegExp, string][] = [
  [/light heavyweight/i, "light-heavyweight"], [/super middleweight/i, "super-middleweight"], [/(super welter|light middle|junior middle)weight/i, "super-welterweight"],
  [/(super light|light welter|junior welter)weight/i, "super-lightweight"], [/(super feather|junior light)weight/i, "super-featherweight"],
  [/(super bantam|junior feather)weight/i, "super-bantamweight"], [/(super fly|junior bantam)weight/i, "super-flyweight"], [/(light fly|junior fly)weight/i, "light-flyweight"],
  [/(minimum|straw|mini fly)weight/i, "minimumweight"], [/cruiserweight/i, "cruiserweight"], [/heavyweight/i, "heavyweight"], [/middleweight/i, "middleweight"],
  [/welterweight/i, "welterweight"], [/lightweight/i, "lightweight"], [/featherweight/i, "featherweight"], [/bantamweight/i, "bantamweight"], [/flyweight/i, "flyweight"],
];
const divisionOf = (t: string) => DIV_NAMES.find(([re]) => re.test(t))?.[1] ?? null;

function bigWins(bouts: BoutView[], n = 5) {
  return bouts
    .filter((b) => b.result === "W")
    .map((b) => ({ b, score: b.opponent.rating + (b.titleFight || titleWon(b.notes) ? 40 : 0) + (["KO", "TKO", "RTD"].includes(b.method) ? 15 : 0) }))
    .sort((x, y) => y.score - x.score || y.b.date.localeCompare(x.b.date))
    .slice(0, n)
    .map((x) => x.b);
}
const START: RatingState = { rating: RATING.startRating, rd: RATING.startRd, vol: 0.06 };

// ───────────────────────────────────────── build (once per build process)
interface Ev {
  date: string;
  a: string; // tracked slug (whose table the row came from)
  b: string | null; // tracked slug or null for an untracked opponent
  bw: WikiBout; // row from A's table
  stub: { name: string; wikiUrl: string | null };
}

const accuracy = { n: 0, hits: 0, clearN: 0, clearHits: 0 };

/** One pre-fight prediction from the replay, for scripts/eval-rating.mjs. p = chance that A wins, y = 1 if A won. */
export interface PredictionRecord {
  date: string;
  p: number;
  y: 0 | 1;
  /** B is a tracked fighter (else an opponent without a profile). */
  tracked: boolean;
  priorA: number;
  priorB: number;
  world: boolean;
}
const predictions: PredictionRecord[] = [];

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
  // career window of each tracked fighter, so a namesake from another era is not matched by name
  const span = new Map<string, [string, string]>();
  for (const s of slugs) {
    const ds = (WIKI.fighters[s]?.bouts ?? []).map((b) => b.date).sort();
    if (ds.length) span.set(s, [ds[0], ds[ds.length - 1]]);
  }
  const inCareer = (s: string, date: string) => {
    const w = span.get(s);
    return !w || (days(date, w[0]) <= 60 && days(w[1], date) <= 60);
  };
  const resolve = (b: WikiBout) => {
    const byTitle = b.opponentWiki && byWiki.get(b.opponentWiki);
    if (byTitle) return byTitle;
    const named = byName.get(fold(b.opponent));
    return named && inCareer(named, b.date) ? named : null;
  };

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

  // opponents without a profile who met 2+ tracked fighters get their own rating (RATING.sharedOpponents)
  const oppKey = (bw: WikiBout) => (bw.opponentWiki ? `w:${bw.opponentWiki}` : `n:${fold(bw.opponent)}`);
  // two tracked fighters must have met him within SHARED_YEARS of each other, and a gap longer than that
  // starts a new person: a name alone can belong to different boxers in different eras
  const SHARED_YEARS = 4;
  const metBy = new Map<string, { a: string; date: string }[]>();
  for (const ev of events) if (!ev.b) metBy.set(oppKey(ev.bw), [...(metBy.get(oppKey(ev.bw)) ?? []), { a: ev.a, date: ev.date }]);
  const isShared = (key: string, a: string, date: string) =>
    (metBy.get(key) ?? []).some((m) => m.a !== a && Math.abs(days(m.date, date)) <= SHARED_YEARS * 365);
  const shared = new Map<string, { st: RatingState; last: string }>();

  // home and age: rating points added to a side's strength for the expected result (not stored)
  // the same order as Fighter.country below, so home ground is tested on the country the site uses
  const countryOf = (s: string) => {
    const raw = seedBySlug.get(s)?.country ?? WIKI.fighters[s]?.country ?? null;
    return factFixes(s).country ?? (raw ? (LEGACY_CODES[raw] ?? raw) : null);
  };
  const dobOf = (s: string) => factFixes(s).dob ?? WIKI.fighters[s]?.dob ?? seedBySlug.get(s)?.dob ?? null;
  const edgeOf = (s: string, bw: WikiBout) => edge({ country: countryOf(s), dob: dobOf(s) }, bw.date, bw.country);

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
    const titleFight = isWorldTitle(bw.notes);
    const sk = !ev.b && RATING.sharedOpponents && isShared(oppKey(bw), ev.a, ev.date) ? oppKey(bw) : null;
    const seen = sk ? shared.get(sk) : undefined;
    const sh = seen && days(seen.last, ev.date) <= SHARED_YEARS * 365 ? seen : undefined;
    const stub = { rating: stubRating(priorA, bw.notes, bw.rounds), rd: RATING.stubRd, vol: 0.06 };
    const B0: RatingState = ev.b ? state.get(ev.b)! : (sh?.st ?? stub);
    const daysB = ev.b ? (lastDate.has(ev.b) ? days(lastDate.get(ev.b)!, ev.date) : 0) : sh ? days(sh.last, ev.date) : 0;
    const edgeA = edgeOf(ev.a, bw);
    const edgeB = ev.b ? edgeOf(ev.b, bw) : 0;
    const daysA = lastDate.has(ev.a) ? days(lastDate.get(ev.a)!, ev.date) : 0;

    // honest test of the model: the prediction made from ratings BEFORE the bout, with the uncertainty
    // grown for the layoff exactly as the site does for a fighter's next bout
    if (bw.result === "W" || bw.result === "L") {
      const p = winProbability(inflateRd(A0, daysA), inflateRd(B0, daysB), edgeA - edgeB);
      const priorB = ev.b ? (count.get(ev.b) ?? 0) : 0;
      predictions.push({ date: ev.date, p, y: bw.result === "W" ? 1 : 0, tracked: !!ev.b, priorA, priorB, world: titleFight });
      // the number shown on the site: decided bouts between two tracked fighters with some history
      if (ev.b && priorA >= 3 && priorB >= 3 && p !== 0.5) {
        const hit = (p > 0.5) === (bw.result === "W");
        accuracy.n++;
        accuracy.hits += hit ? 1 : 0;
        if (Math.max(p, 1 - p) >= 0.65) (accuracy.clearN++, (accuracy.clearHits += hit ? 1 : 0));
      }
    }
    const outcome = bw.result === "W" ? "A" : bw.result === "L" ? "B" : bw.result === "D" ? "Draw" : "NC";
    const regional = !titleFight && regionalTitles(bw.notes).length > 0;
    const out = rateBout({
      a: A0,
      b: B0,
      outcome,
      method,
      round: bw.round,
      daysSinceLastA: daysA,
      daysSinceLastB: daysB,
      stakes: (titleFight ? RATING.worldStakes : regional ? RATING.regionalStakes : 1) * (bw.rounds !== null && bw.rounds <= 6 ? RATING.shortBoutStakes : 1),
      edgeA,
      edgeB,
    });
    if (sk && method !== "NC") shared.set(sk, { st: out.b, last: ev.date });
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
    // uncertainty keeps growing until today for anyone still boxing (predictions of their next bout use it)
    const st0 = state.get(s) ?? { rating: sf?.seed ?? 1500, rd: 200, vol: 0.06 };
    const st = !w?.legend && lastDate.has(s) ? inflateRd(st0, days(lastDate.get(s)!, AS_OF)) : st0;
    const hist = history.get(s)!;
    if (hist.length === 0) hist.push({ date: monthsAgo(AS_OF, 12), rating: st.rating, rd: st.rd, change: 0 });
    if (!w?.legend) hist.push({ date: AS_OF, rating: st.rating, rd: st.rd, change: 0 }); // legends' charts end with their career

    const wins = fb.filter((b) => b.result === "W");
    const record: Fighter["record"] = fb.length
      ? [wins.length, fb.filter((b) => b.result === "L").length, fb.filter((b) => b.result === "D").length, wins.filter((b) => ["KO", "TKO", "RTD"].includes(b.method)).length]
      : sf?.record ?? [0, 0, 0, 0];
    const lastFight = fb[0]?.date ?? null;
    const titles = (w ? w.titles : (sf?.titles ?? [])).filter((t): t is OrgCode => ORGANIZATIONS.some((o) => o.code === t));
    const regional = (Object.entries(REGIONAL_HOLDERS.titles) as [RegionalCode, typeof REGIONAL_HOLDERS.titles.EBU][])
      .filter(([, hs]) => hs.some((h) => (h.wiki && w?.wiki && h.wiki === w.wiki) || fold(h.name) === fold(w?.name ?? (sf ? `${sf.first} ${sf.last}` : ""))))
      .map(([c]) => c);
    const legend = !!w?.legend;
    // peak: best rating once the fighter has 10+ bouts (early-career ratings are too uncertain)
    const settled = hist.filter((p, i) => i >= Math.min(10, hist.length - 1));
    const peakPt = settled.reduce((m, p) => (p.rating > m.rating ? p : m), settled[0] ?? hist[0]);
    const titlesWon = [...fb]
      .reverse()
      .filter((b) => b.result === "W")
      .map((b) => ({ date: b.date, title: titleWon(b.notes), opponent: b.opponent.name }))
      .filter((t): t is { date: string; title: string; opponent: string } => !!t.title);

    const fix = factFixes(s);
    return {
      slug: s,
      name: w?.name ?? `${sf!.first} ${sf!.last}`,
      nick: sf?.nick ?? w?.nickname,
      aliases: sf?.aliases ?? [],
      country: fix.country ?? LEGACY_CODES[sf?.country ?? w?.country ?? ""] ?? sf?.country ?? w?.country ?? "",
      sex: w?.sex ?? sf?.sex ?? "M",
      dob: fix.dob ?? w?.dob ?? sf?.dob ?? null,
      age: ageOn(fix.dob ?? w?.dob ?? sf?.dob, AS_OF),
      stance: fix.stance ?? w?.stance ?? sf?.stance ?? null,
      height: fix.height ?? w?.heightCm ?? sf?.height ?? null,
      reach: fix.reach ?? w?.reachCm ?? sf?.reach ?? null,
      division: womenDivision(w?.division ?? sf!.division, fb),
      titles,
      regional,
      record,
      nc: fb.filter((b) => b.result === "NC").length,
      status: legend || (!sf?.comeback && retiredPerWikipedia(w?.story)) ? "Retired" : !sf?.comeback && lastFight && days(lastFight, AS_OF) > 548 ? "Inactive" : "Active",
      legend,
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
      articleBytes: w?.articleBytes ?? 0,
      peak: { rating: peakPt.rating, date: peakPt.date },
      career: { from: fb.at(-1)?.date ?? null, to: lastFight },
      bigWins: bigWins(fb),
      titlesWon,
      fame: 0,
    };
  });

  // Fan-interest percentile. Pageviews are the best signal; when the pageviews API could not be
  // reached for most fighters, fall back to Wikipedia article length (better-known boxers have longer articles).
  // Legends are excluded so they don't push today's fighters down.
  const current = fighters.filter((f) => !f.legend);
  const useViews = current.filter((f) => f.views > 0).length >= current.length * 0.8;
  const signal = (f: Fighter) => (useViews ? f.views : f.articleBytes);
  const sorted = current.map(signal).sort((x, y) => x - y);
  for (const f of fighters) {
    const below = sorted.filter((v) => v < signal(f)).length;
    f.fame = f.legend ? 1 : current.length > 1 ? below / (current.length - 1) : 0;
  }

  return { fighters, bySlug: new Map(fighters.map((f) => [f.slug, f])) };
}

const DB = build();

/** Every pre-fight prediction of the replay (for scripts/eval-rating.mjs; not used by pages). */
export const getPredictionLog = () => predictions;

/** How often the rating favourite won past fights (see the test in build()); "clear" = favourite at 65 % or more. */
export function getModelAccuracy() {
  const pct = (h: number, n: number) => (n ? Math.round((100 * h) / n) : 0);
  return { n: accuracy.n, pct: pct(accuracy.hits, accuracy.n), clearN: accuracy.clearN, clearPct: pct(accuracy.clearHits, accuracy.clearN) };
}

// ───────────────────────────────────────── queries
export const getFighters = () => DB.fighters;
export const getLegends = () => DB.fighters.filter((f) => f.legend).sort((a, b) => b.peak.rating - a.peak.rating);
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
  movement: number | null; // + = moved up vs 30 days ago, null = new entry
  fighter: Fighter;
}

function pool(key: RankingKey) {
  // fighters kept by hand without any bouts (e.g. no Wikipedia article yet) have no measured rating to rank
  const active = DB.fighters.filter((f) => f.status === "Active" && f.bouts.length > 0);
  if (key === "p4p") return active.filter((f) => f.sex === "M");
  if (key === "women") return active.filter((f) => f.sex === "F");
  return active.filter((f) => f.division === key);
}

/** Ranking pages: P4P + every men's division, then women's P4P and the women's divisions that have fighters. */
export function rankingKeys(): string[] {
  return ["p4p", ...WEIGHT_CLASSES.filter((w) => w.sex === "M" || w.slug === "women" || pool(w.slug).length > 0).map((w) => w.slug)];
}

/** Within this many points the ratings count as level, and the winner of their last meeting goes first. */
const H2H_MARGIN = 25;
/** Rankings list only fighters whose strength is well measured (rating deviation at most this). */
const MAX_RD = 300;
/** After a layoff this long a fighter is ranked again only from the second bout back (one win over a journeyman says little). */
const COMEBACK_YEARS = 5;

function backTooRecently(f: Fighter) {
  const [last, prev] = f.bouts;
  return !!last && !!prev && days(prev.date, last.date) >= COMEBACK_YEARS * 365;
}

/** Who won the last decided bout between two fighters: 1 = a, -1 = b, 0 = never met or drew. */
function lastMeeting(a: Fighter, b: Fighter) {
  const m = a.bouts.find((x) => x.opponent.slug === b.slug && (x.result === "W" || x.result === "L" || x.result === "D"));
  return !m ? 0 : m.result === "W" ? 1 : m.result === "L" ? -1 : 0;
}

/** By rating, then fighters level on rating are put in the order of their last head-to-head result. */
function rankOrder(list: Fighter[], r: (f: Fighter) => number = (f) => f.rating) {
  const out = [...list].sort((a, b) => r(b) - r(a));
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (let i = 0; i + 1 < out.length; i++) {
      const [hi, lo] = [out[i], out[i + 1]];
      if (r(hi) - r(lo) <= H2H_MARGIN && lastMeeting(lo, hi) === 1) {
        out[i] = lo;
        out[i + 1] = hi;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return out;
}

export function getRankings(key: RankingKey, limit = 100): RankingRow[] {
  const all = pool(key);
  const list = all.filter((f) => f.rd <= MAX_RD && !backTooRecently(f));
  const now = rankOrder(list);
  const past = monthsAgo(AS_OF, 1);
  const before = rankOrder(list.filter((f) => f.history[0].date <= past), (f) => ratingAt(f, past)).map((f) => f.slug);
  return now.slice(0, limit).map((f, i) => {
    const prev = before.indexOf(f.slug);
    return { rank: i + 1, movement: prev === -1 ? null : prev - i, fighter: f };
  });
}

/** Current belt holders of a ranking, with their place (null when the ranking leaves them out for now). */
export function getBeltHolders(key: RankingKey) {
  const ranks = new Map(getRankings(key).map((r) => [r.fighter.slug, r.rank]));
  return pool(key)
    .filter((f) => f.titles.length > 0)
    .map((f) => ({ fighter: f, rank: ranks.get(f.slug) ?? null }))
    .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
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
    .filter((f) => f.titles.length && !f.legend)
    .sort((a, b) => (a.sex === b.sex ? divIndex(b.division) - divIndex(a.division) : a.sex === "M" ? -1 : 1));
}

const haveMet = (a: Fighter, b: Fighter) => a.bouts.some((x) => x.opponent.slug === b.slug);

export type FightTag = "Fans want it" | "Undisputed on the line" | "Unification" | "Undefeated clash" | "Superfight" | "P4P clash" | "Fan favourite" | "Title fight";

export interface DreamFight {
  id: string;
  divisions: string[]; // division slugs (two when the fighters are in adjacent divisions)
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
/**
 * Fights fans ask for most loudly (posters, polls, social media), kept by hand.
 * They lead the list even when the model would not pick them (a trilogy, a fighter between divisions).
 */
const FANS_WANT: [string, string][] = [
  ["naoya-inoue", "jesse-rodriguez"],
  ["bruce-carrington", "rafael-espinoza"],
  ["devin-haney", "shakur-stevenson"],
  ["ryan-garcia", "teofimo-lopez"],
  ["jaron-ennis", "sebastian-fundora"],
  ["dmitry-bivol", "artur-beterbiev"],
  ["david-benavidez", "jai-opetaia"],
];

export function getDreamFights(limit = 10): DreamFight[] {
  const p4pTop = new Set(getRankings("p4p", 10).map((r) => r.fighter.slug));
  const divTop3 = new Set(WEIGHT_CLASSES.flatMap((w) => getRankings(w.slug, 3).map((r) => r.fighter.slug)));
  const active = DB.fighters.filter((f) => f.status === "Active" && f.bouts.length >= 5);
  const undefeated = (f: Fighter) => f.record[1] === 0 && f.record[0] >= 10;
  const pairs: DreamFight[] = [];

  const wanted = new Set(FANS_WANT.map((p) => [...p].sort().join("|")));
  const rate = (a: Fighter, b: Fighter, fans = false) => {
      if (b.rating > a.rating) [a, b] = [b, a];
      const same = a.division === b.division;

      const tags: FightTag[] = fans ? ["Fans want it"] : [];
      const belts = new Set([...a.titles, ...b.titles]);
      const disjoint = a.titles.every((t) => !b.titles.includes(t));
      if (same && a.titles.length && b.titles.length && disjoint) tags.push(belts.size === 4 ? "Undisputed on the line" : "Unification");
      else if (a.titles.length || b.titles.length) tags.push("Title fight");
      if (undefeated(a) && undefeated(b)) tags.push("Undefeated clash");
      if (!same && divTop3.has(a.slug) && divTop3.has(b.slug)) tags.push("Superfight");
      if (p4pTop.has(a.slug) && p4pTop.has(b.slug)) tags.push("P4P clash");

      const pA = winProbability(a, b, matchupEdge(a, b, { date: AS_OF }));
      const pop = 1.25 * Math.sqrt(a.fame * b.fame); // both need to be well known; 0..1.25
      if (!fans && a.fame >= 0.7 && b.fame >= 0.7) tags.push("Fan favourite");
      const quality = Math.max(0, Math.min(1.5, ((a.rating + b.rating) / 2 - 1950) / 400));
      const competitive = 1 - Math.abs(pA - 0.5) * 2;
      const bonus =
        (tags.includes("Undisputed on the line") ? 0.8 : tags.includes("Unification") ? 0.5 : 0) +
        (tags.includes("Undefeated clash") ? 0.3 : 0) +
        (tags.includes("Superfight") ? 0.25 : 0) +
        (tags.includes("P4P clash") ? 0.3 : 0) -
        (same ? 0 : 0.15);
      const score = 1.3 * pop + quality + 0.6 * competitive + bonus + (fans ? 10 : 0);
      const divisions = same ? [a.division] : [b.division, a.division];
      pairs.push({ id: `${a.slug}-${b.slug}`, divisions, a, b, pA, stars: 0, score, tags });
  };
  for (const [x, y] of FANS_WANT) {
    const a = getFighter(x), b = getFighter(y);
    if (a && b && !a.legend && !b.legend) rate(a, b, true);
  }
  for (let i = 0; i < active.length; i++)
    for (let j = i + 1; j < active.length; j++) {
      const [a, b] = [active[i], active[j]];
      if (a.sex !== b.sex || haveMet(a, b) || wanted.has([a.slug, b.slug].sort().join("|"))) continue;
      if (Math.abs(divIndex(a.division) - divIndex(b.division)) > 1) continue;
      rate(a, b);
    }

  // greedy pick: best first, each fighter once so the short list stays varied (fans' picks always make it)
  pairs.sort((x, y) => y.score - x.score);
  const used = new Map<string, number>();
  const out: DreamFight[] = [];
  for (const p of pairs) {
    if (!p.tags.includes("Fans want it") && (used.has(p.a.slug) || used.has(p.b.slug))) continue;
    used.set(p.a.slug, (used.get(p.a.slug) ?? 0) + 1);
    used.set(p.b.slug, (used.get(p.b.slug) ?? 0) + 1);
    out.push(p);
    if (out.length >= limit) break;
  }
  // stars compare the model's picks with each other; fans' picks get full marks
  const top = out.find((p) => !p.tags.includes("Fans want it"))?.score ?? 1;
  return out.map((p) => ({ ...p, stars: p.tags.includes("Fans want it") ? 5 : Math.max(1, Math.min(5, Math.round((p.score / top) * 5))) }));
}

export { compareFighters };
export function compare(aSlug: string, bSlug: string) {
  const a = getFighter(aSlug);
  const b = getFighter(bSlug);
  if (!a || !b) return null;
  return compareFighters(a, b);
}

export { divisionName };

/** Data for the search palette, served as /data/search.json and loaded on demand (names are not translated). */
export function searchData() {
  return {
    fighters: DB.fighters.map((f) => ({ s: f.slug, n: f.name, d: f.division, c: f.country, t: [f.name, f.nick ?? "", ...f.aliases].join(" ").toLowerCase() })),
    divisions: rankingKeys(),
  };
}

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

// ───────────────────────────────────────── name lookup (upcoming fights)
let NAME_INDEX: Map<string, Fighter> | null = null;
const nameKey = (s: string) => fold(s).replace(/\b(jr|sr|ii|iii)\b/g, "").replace(/\s+/g, " ").trim();
/** Tracked, non-legend fighter by full name or alias ("Jesus Ramos Jr." finds "Jesús Ramos"). */
export function findFighterByName(name: string): Fighter | null {
  if (!NAME_INDEX) {
    NAME_INDEX = new Map();
    for (const f of DB.fighters) {
      if (f.legend) continue;
      for (const n of [f.name, ...f.aliases]) NAME_INDEX.set(nameKey(n), f);
    }
  }
  return NAME_INDEX.get(nameKey(name)) ?? null;
}

/** Current EBU / British / Commonwealth holders, linked to CORNER. profiles where we have one. */
export function getRegionalHolders(code: RegionalCode) {
  return REGIONAL_HOLDERS.titles[code].map((h) => ({
    ...h,
    fighter: DB.fighters.find((f) => f.regional.includes(code) && (f.name === h.name || fold(f.name) === fold(h.name) || (h.wiki && WIKI.fighters[f.slug]?.wiki === h.wiki))) ?? null,
  }));
}
