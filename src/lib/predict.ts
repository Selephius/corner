// Fight prediction from the data the site already has. Client-safe (no dataset import): the compare page runs it in
// the browser on the two fighters' JSON, the upcoming-fights page runs it at build time.
import { winProbability } from "@/lib/rating/glicko2";
import { matchupEdge } from "@/lib/rating/edge";
import type { BoutView, Fighter } from "@/lib/data";

export type PredictFighter = Pick<Fighter, "slug" | "name" | "rating" | "rd" | "vol" | "record" | "koPct" | "form" | "age" | "reach" | "dob" | "country"> &
  Partial<Pick<Fighter, "stance" | "height" | "lastFight">> & {
  bouts: BoutView[];
};

/** Who wins and how: the four outcomes add up to 1 (draws are rare and left out). */
export interface Outcomes { aStop: number; aPoints: number; bPoints: number; bStop: number }
export type OutcomeKey = keyof Outcomes;

/** One plain-language reason, in favour of `side`. Numbers fill the sentence in the reader's language. */
export type ReasonKind =
  | "rating" | "reach" | "height" | "power" | "puncher" | "chin" | "form" | "rising" | "age" | "h2h" | "common"
  | "level" | "bestWin" | "titleExp" | "distance" | "rust" | "home" | "southpaw" | "unbeaten" | "upset";
/** One plain-language reason, in favour of `side`. Numbers (and a name `s`) fill the sentence in the reader's language. */
export interface Reason { side: "a" | "b"; kind: ReasonKind; n: number; m?: number; s?: string }

export interface Prediction {
  pA: number;
  outcomes: Outcomes;
  likely: OutcomeKey;
  /** rounds in which a stoppage is most likely, when the fighters' history shows enough stoppages */
  rounds: [number, number] | null;
  /** why the favourite is favoured (up to 3) */
  reasons: Reason[];
  /** where the underdog's chances lie (up to 3) */
  chances: Reason[];
}

const STOP = new Set(["KO", "TKO", "RTD"]);
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

// Typical pro values the numbers are pulled towards when a fighter has few fights, so one early KO doesn't make a puncher.
const POWER_PRIOR = 0.55; // share of wins that come inside the distance
const FRAGILE_PRIOR = 0.06; // share of fights lost inside the distance

function profile(f: PredictFighter) {
  const decided = f.bouts.filter((b) => b.result === "W" || b.result === "L");
  const wins = decided.filter((b) => b.result === "W");
  const stops = wins.filter((b) => STOP.has(b.method));
  const stopped = decided.filter((b) => b.result === "L" && STOP.has(b.method));
  // fighters without a bout list (seeded from a record only) still have wins and KOs
  const winsN = wins.length || f.record[0];
  const stopsN = wins.length ? stops.length : f.record[3];
  const fights = Math.max(decided.length, f.record[0] + f.record[1]);
  return {
    power: (stopsN + POWER_PRIOR * 6) / (winsN + 6),
    fragile: (stopped.length + FRAGILE_PRIOR * 12) / (fights + 12),
    stoppedN: stopped.length,
    finishRounds: stops.flatMap((b) => (b.round ? [b.round] : [])),
    stoppedRounds: stopped.flatMap((b) => (b.round ? [b.round] : [])),
  };
}

/** Chance that the winner stops the loser, from the winner's power, the loser's history and how lopsided the fight is. */
const finishChance = (winnerPower: number, loserFragile: number, winChance: number) =>
  clamp(winnerPower * clamp(Math.sqrt(loserFragile / FRAGILE_PRIOR), 0.6, 1.5) * (0.75 + 0.5 * winChance), 0.05, 0.85);

function quartiles(xs: number[], cap: number): [number, number] | null {
  if (xs.length < 3) return null;
  const s = [...xs].sort((x, y) => x - y);
  const at = (q: number) => s[Math.min(s.length - 1, Math.floor(q * s.length))];
  const lo = Math.min(at(0.25), cap);
  return [lo, Math.max(lo, Math.min(at(0.75), cap))];
}

const DECIDED = (b: BoutView) => b.result === "W" || b.result === "L";
const oppKey = (b: BoutView) => b.opponent.slug ?? b.opponent.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const monthsBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / (30.44 * 864e5);

/**
 * Every reason the data can back, with a weight for how much it matters, for both sides. Boxing analysts look at the
 * same things: level of opposition, best wins, experience at world level and over 12 rounds, size, stance, power and
 * chin, form and momentum, ring rust, home crowd, common opponents.
 */
function candidates(a: PredictFighter, b: PredictFighter, pa: ReturnType<typeof profile>, pb: ReturnType<typeof profile>, where: { date?: string; country?: string | null }) {
  const out: (Reason & { w: number })[] = [];
  const both = (fn: (me: PredictFighter, other: PredictFighter, side: "a" | "b", pm: ReturnType<typeof profile>, po: ReturnType<typeof profile>) => void) => {
    fn(a, b, "a", pa, pb);
    fn(b, a, "b", pb, pa);
  };
  const today = where.date ?? new Date().toISOString().slice(0, 10);
  const ra = Math.round(a.rating), rb = Math.round(b.rating);
  if (Math.abs(ra - rb) >= 30) out.push({ side: ra > rb ? "a" : "b", kind: "rating", n: Math.max(ra, rb), m: Math.min(ra, rb), w: Math.abs(ra - rb) / 30 });

  const avgOpp = (f: PredictFighter) => {
    const xs = f.bouts.filter(DECIDED).slice(0, 8).map((x) => x.opponent.rating);
    return xs.length >= 4 ? Math.round(xs.reduce((p, q) => p + q, 0) / xs.length) : null;
  };
  const best = (f: PredictFighter) => f.bouts.filter((x) => x.result === "W").sort((x, y) => y.opponent.rating - x.opponent.rating)[0] ?? null;
  const titleFights = (f: PredictFighter) => f.bouts.filter((x) => x.titleFight).length;
  const distance = (f: PredictFighter) => f.bouts.filter((x) => (x.rounds ?? 0) >= 10 && !STOP.has(x.method) && x.round === x.rounds).length;
  const wonN = (f: PredictFighter) => f.form.filter((r) => r === "W").length;

  both((me, other, side, pm, po) => {
    if (me.reach && other.reach && me.reach - other.reach >= 5) out.push({ side, kind: "reach", n: me.reach - other.reach, w: (0.8 * (me.reach - other.reach)) / 5 });
    else if (me.height && other.height && me.height - other.height >= 7) out.push({ side, kind: "height", n: me.height - other.height, w: 0.5 });
    if (me.koPct - other.koPct >= 15) out.push({ side, kind: "power", n: me.koPct, m: other.koPct, w: (0.9 * (me.koPct - other.koPct)) / 15 });
    else if (me.koPct >= 60 && pm.power >= 0.6) out.push({ side, kind: "puncher", n: me.koPct, w: 0.45 });
    if (po.stoppedN >= 2 && pm.stoppedN === 0) out.push({ side, kind: "chin", n: po.stoppedN, w: 0.6 * po.stoppedN });
    if (wonN(me) - wonN(other) >= 2) out.push({ side, kind: "form", n: wonN(me), w: 0.8 });
    if (me.age && other.age && other.age - me.age >= 5 && other.age >= 33) out.push({ side, kind: "age", n: other.age - me.age, w: (0.7 * (other.age - me.age)) / 5 });

    // level of opposition lately, and the best win (opponent's rating at the time)
    const am = avgOpp(me), ao = avgOpp(other);
    if (am && ao && am - ao >= 60) out.push({ side, kind: "level", n: am, m: ao, w: (0.9 * (am - ao)) / 60 });
    const bm = best(me), bo = best(other);
    if (bm && bm.opponent.rating - (bo?.opponent.rating ?? 0) >= 60)
      out.push({ side, kind: "bestWin", n: Math.round(bm.opponent.rating), s: bm.opponent.name, w: 0.85 });

    // experience: world title fights, fights that went 10+ rounds
    const tm = titleFights(me), to = titleFights(other);
    if (tm >= 2 && tm - to >= 3) out.push({ side, kind: "titleExp", n: tm, m: to, w: 0.75 + 0.05 * Math.min(10, tm - to) });
    const dm = distance(me), dd = distance(other);
    if (dm >= 3 && dd <= 1) out.push({ side, kind: "distance", n: dm, m: dd, w: 0.55 });

    // ring rust: the other one has been out for a year or more, this one is active
    if (me.lastFight && other.lastFight) {
      const om = monthsBetween(other.lastFight, today), mm = monthsBetween(me.lastFight, today);
      if (om >= 12 && mm <= 9) out.push({ side, kind: "rust", n: Math.floor(om), w: 0.5 + Math.min(0.5, (om - 12) / 24) });
    }
    if (where.country && me.country === where.country && other.country !== where.country) out.push({ side, kind: "home", n: 0, w: 0.55 });
    if (me.stance === "Southpaw" && other.stance === "Orthodox") out.push({ side, kind: "southpaw", n: 0, w: 0.35 });
    if (me.record[1] === 0 && me.record[0] >= 10 && other.record[1] > 0) out.push({ side, kind: "unbeaten", n: me.record[0], w: 0.4 });

    // momentum: rating gained over the last 3 fights
    const last3 = me.bouts.filter(DECIDED).slice(0, 3);
    if (last3.length === 3) {
      const gain = Math.round(last3[0].ratingAfter - last3[2].ratingBefore);
      if (gain >= 60) out.push({ side, kind: "rising", n: gain, w: 0.5 + Math.min(0.4, (gain - 60) / 150) });
    }

    // common opponents: this one beat someone who beat the other one
    const lostTo = new Map(other.bouts.filter((x) => x.result === "L").map((x) => [oppKey(x), x] as const));
    const common = me.bouts.find((x) => x.result === "W" && x.opponent.slug !== other.slug && lostTo.has(oppKey(x)));
    if (common) out.push({ side, kind: "common", n: 0, s: common.opponent.name, w: 1.1 });
  });

  const met = a.bouts.filter((x) => x.opponent.slug === b.slug && DECIDED(x));
  if (met.length) {
    const aWins = met.filter((x) => x.result === "W").length;
    if (aWins !== met.length - aWins) out.push({ side: aWins > met.length - aWins ? "a" : "b", kind: "h2h", n: Math.max(aWins, met.length - aWins), w: 2 });
  }
  return out;
}

/** The favourite's strongest reasons and the underdog's best chances, three of each at most. */
function reasons(fav: "a" | "b", pA: number, all: (Reason & { w: number })[]) {
  const pick = (side: "a" | "b") => all.filter((r) => r.side === side).sort((x, y) => y.w - x.w).slice(0, 3).map(({ w: _w, ...r }) => r);
  const dog = fav === "a" ? "b" : "a";
  const chances = pick(dog);
  // every underdog has a chance: when the data shows nothing special, say how big it is
  if (!chances.length) chances.push({ side: dog, kind: "upset", n: Math.round(100 * (fav === "a" ? 1 - pA : pA)) });
  return { reasons: pick(fav), chances };
}

/**
 * Predict A vs B. `scheduled` is the number of rounds when the fight is booked (12 for most title fights);
 * `where` = the bout's date and country (home ground and age count; unknown = neutral venue, today).
 */
export function predictFight(a: PredictFighter, b: PredictFighter, scheduled?: number | null, where: { date?: string; country?: string | null } = {}): Prediction {
  const pA = winProbability(a, b, matchupEdge(a, b, where));
  const pa = profile(a), pb = profile(b);
  const fa = finishChance(pa.power, pb.fragile, pA);
  const fb = finishChance(pb.power, pa.fragile, 1 - pA);
  const outcomes: Outcomes = { aStop: pA * fa, aPoints: pA * (1 - fa), bPoints: (1 - pA) * (1 - fb), bStop: (1 - pA) * fb };
  // the likely result is how the favourite wins: a single outcome of the underdog can be bigger
  // than either of the favourite's two (35 % + 25 % for him, 40 % for the other) and would mislead
  const mine: OutcomeKey[] = pA >= 0.5 ? ["aStop", "aPoints"] : ["bPoints", "bStop"];
  const likely = outcomes[mine[0]] >= outcomes[mine[1]] ? mine[0] : mine[1];
  // rounds come from the more likely finisher's stoppages and the other one's losses inside the distance
  const aFinishes = outcomes.aStop >= outcomes.bStop;
  const pool = aFinishes ? [...pa.finishRounds, ...pb.stoppedRounds] : [...pb.finishRounds, ...pa.stoppedRounds];
  return { pA, outcomes, likely, rounds: quartiles(pool, scheduled ?? 12), ...reasons(pA >= 0.5 ? "a" : "b", pA, candidates(a, b, pa, pb, where)) };
}

/** Who the likely outcome favours, for short labels. */
export const outcomeSide = (k: OutcomeKey): "a" | "b" => (k === "aStop" || k === "aPoints" ? "a" : "b");
export const isStoppage = (k: OutcomeKey) => k === "aStop" || k === "bStop";
