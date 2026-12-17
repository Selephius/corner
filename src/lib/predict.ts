// Fight prediction from the data the site already has. Client-safe (no dataset import): the compare page runs it in
// the browser on the two fighters' JSON, the upcoming-fights page runs it at build time.
import { winProbability } from "@/lib/rating/glicko2";
import { matchupEdge } from "@/lib/rating/edge";
import type { BoutView, Fighter } from "@/lib/data";

export type PredictFighter = Pick<Fighter, "slug" | "name" | "rating" | "rd" | "vol" | "record" | "koPct" | "form" | "age" | "reach" | "dob" | "country"> & {
  bouts: BoutView[];
};

/** Who wins and how: the four outcomes add up to 1 (draws are rare and left out). */
export interface Outcomes { aStop: number; aPoints: number; bPoints: number; bStop: number }
export type OutcomeKey = keyof Outcomes;

/** One plain-language reason, in favour of `side`. Numbers fill the sentence in the reader's language. */
export interface Reason { side: "a" | "b"; kind: "rating" | "reach" | "power" | "chin" | "form" | "age" | "h2h"; n: number; m?: number }

export interface Prediction {
  pA: number;
  outcomes: Outcomes;
  likely: OutcomeKey;
  /** rounds in which a stoppage is most likely, when the fighters' history shows enough stoppages */
  rounds: [number, number] | null;
  reasons: Reason[];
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

function reasons(a: PredictFighter, b: PredictFighter, pa: ReturnType<typeof profile>, pb: ReturnType<typeof profile>): Reason[] {
  const out: (Reason & { w: number })[] = [];
  const side = (x: number, y: number): "a" | "b" => (x > y ? "a" : "b");
  const ra = Math.round(a.rating), rb = Math.round(b.rating);
  if (Math.abs(ra - rb) >= 30) out.push({ side: side(ra, rb), kind: "rating", n: Math.max(ra, rb), m: Math.min(ra, rb), w: Math.abs(ra - rb) / 30 });
  if (a.reach && b.reach && Math.abs(a.reach - b.reach) >= 5)
    out.push({ side: side(a.reach, b.reach), kind: "reach", n: Math.abs(a.reach - b.reach), w: (0.8 * Math.abs(a.reach - b.reach)) / 5 });
  if (Math.abs(a.koPct - b.koPct) >= 15)
    out.push({ side: side(a.koPct, b.koPct), kind: "power", n: Math.max(a.koPct, b.koPct), m: Math.min(a.koPct, b.koPct), w: (0.9 * Math.abs(a.koPct - b.koPct)) / 15 });
  // "chin": the other one has been stopped at least twice, this one never
  if (pb.stoppedN >= 2 && pa.stoppedN === 0) out.push({ side: "a", kind: "chin", n: pb.stoppedN, w: 0.6 * pb.stoppedN });
  if (pa.stoppedN >= 2 && pb.stoppedN === 0) out.push({ side: "b", kind: "chin", n: pa.stoppedN, w: 0.6 * pa.stoppedN });
  const won = (f: PredictFighter) => f.form.filter((r) => r === "W").length;
  if (Math.abs(won(a) - won(b)) >= 2) out.push({ side: side(won(a), won(b)), kind: "form", n: Math.max(won(a), won(b)), w: 0.8 });
  if (a.age && b.age && Math.abs(a.age - b.age) >= 5 && Math.max(a.age, b.age) >= 33)
    out.push({ side: side(b.age, a.age), kind: "age", n: Math.abs(a.age - b.age), w: (0.7 * Math.abs(a.age - b.age)) / 5 });
  const met = a.bouts.filter((x) => x.opponent.slug === b.slug && (x.result === "W" || x.result === "L"));
  if (met.length) {
    const aWins = met.filter((x) => x.result === "W").length;
    if (aWins !== met.length - aWins) out.push({ side: aWins > met.length - aWins ? "a" : "b", kind: "h2h", n: Math.max(aWins, met.length - aWins), w: 2 });
  }
  return out.sort((x, y) => y.w - x.w).slice(0, 3).map(({ w: _w, ...r }) => r);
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
  return { pA, outcomes, likely, rounds: quartiles(pool, scheduled ?? 12), reasons: reasons(a, b, pa, pb) };
}

/** Who the likely outcome favours, for short labels. */
export const outcomeSide = (k: OutcomeKey): "a" | "b" => (k === "aStop" || k === "aPoints" ? "a" : "b");
export const isStoppage = (k: OutcomeKey) => k === "aStop" || k === "bStop";
