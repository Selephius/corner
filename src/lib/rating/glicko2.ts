/**
 * Glicko-2 (Glickman, 2012) with boxing-specific modifiers.
 *
 * Each bout is treated as its own rating period of one game. Before the bout,
 * RD grows with the time since the fighter's previous fight (inactivity →
 * more uncertainty). Afterwards the rating change is scaled by the
 * margin-of-victory multiplier (KO beats a split decision).
 * All tunable numbers live in ./params.ts.
 */
import { RATING } from "./params";

export type Method = "KO" | "TKO" | "RTD" | "UD" | "SD" | "MD" | "PTS" | "DQ" | "TD" | "Draw" | "NC";

export interface RatingState {
  rating: number; // display scale, 1500 = average pro
  rd: number; // rating deviation
  vol: number; // volatility σ
}

const SCALE = 173.7178;
const EPS = 0.000001;
const MAX_RD = 350;
const MIN_RD = 45;
/** Margin-of-victory multipliers applied to the rating delta. */
export const MOV = RATING.mov as Record<Method, number>;
const STOPPAGE = new Set<Method>(["KO", "TKO", "RTD"]);

const g = (phi: number) => 1 / Math.sqrt(1 + (3 * phi * phi) / (Math.PI * Math.PI));
const E = (mu: number, muJ: number, phiJ: number) => 1 / (1 + Math.exp(-g(phiJ) * (mu - muJ)));

/** Grow RD for inactivity. `days` = days since the previous bout. */
export function inflateRd(state: RatingState, days: number): RatingState {
  const months = Math.max(0, days) / 30.44;
  const rd = Math.min(MAX_RD, Math.sqrt(state.rd ** 2 + RATING.rdGrowthPerMonth ** 2 * months));
  return { ...state, rd };
}

/**
 * Core Glicko-2 single-game update. `score` = 1 win, 0.5 draw, 0 loss.
 */
export function glickoUpdate(p: RatingState, o: RatingState, score: number): RatingState {
  const mu = (p.rating - 1500) / SCALE;
  const phi = p.rd / SCALE;
  const muJ = (o.rating - 1500) / SCALE;
  const phiJ = o.rd / SCALE;

  const gJ = g(phiJ);
  const eJ = E(mu, muJ, phiJ);
  const v = 1 / (gJ * gJ * eJ * (1 - eJ));
  const delta = v * gJ * (score - eJ);

  // volatility — Illinois algorithm (step 5 of the paper)
  const a = Math.log(p.vol * p.vol);
  const f = (x: number) => {
    const ex = Math.exp(x);
    const num = ex * (delta * delta - phi * phi - v - ex);
    const den = 2 * (phi * phi + v + ex) ** 2;
    return num / den - (x - a) / (RATING.tau * RATING.tau);
  };
  let A = a;
  let B: number;
  if (delta * delta > phi * phi + v) {
    B = Math.log(delta * delta - phi * phi - v);
  } else {
    let k = 1;
    while (f(a - k * RATING.tau) < 0) k++;
    B = a - k * RATING.tau;
  }
  let fA = f(A);
  let fB = f(B);
  for (let i = 0; i < 100 && Math.abs(B - A) > EPS; i++) {
    const C = A + ((A - B) * fA) / (fB - fA);
    const fC = f(C);
    if (fC * fB <= 0) {
      A = B;
      fA = fB;
    } else {
      fA /= 2;
    }
    B = C;
    fB = fC;
  }
  const vol = Math.exp(A / 2);

  const phiStar = Math.sqrt(phi * phi + vol * vol);
  const phiNew = 1 / Math.sqrt(1 / (phiStar * phiStar) + 1 / v);
  const muNew = mu + phiNew * phiNew * gJ * (score - eJ);

  return {
    rating: muNew * SCALE + 1500,
    rd: Math.max(MIN_RD, Math.min(MAX_RD, phiNew * SCALE)),
    vol,
  };
}

export interface BoutInput {
  a: RatingState;
  b: RatingState;
  /** "A" | "B" | "Draw" | "NC" */
  outcome: "A" | "B" | "Draw" | "NC";
  method: Method;
  daysSinceLastA: number;
  daysSinceLastB: number;
  /** Extra weight for prestige bouts (e.g. European, British, Commonwealth title fights); 1 = normal. */
  stakes?: number;
  /** Round the bout ended in (for early stoppages). */
  round?: number | null;
  /** Rating points added to each side's strength for the expected result only (home, age); not stored. */
  edgeA?: number;
  edgeB?: number;
}

/** Rate one bout. Returns both fighters' new states. */
export function rateBout(input: BoutInput): { a: RatingState; b: RatingState } {
  if (input.outcome === "NC" || input.method === "NC") return { a: input.a, b: input.b };

  const a0 = inflateRd(input.a, input.daysSinceLastA);
  const b0 = inflateRd(input.b, input.daysSinceLastB);
  const sA = input.outcome === "A" ? 1 : input.outcome === "B" ? 0 : 0.5;

  // the expected result uses each side's effective strength (home, age); the stored rating moves by the same amount
  const ea = input.edgeA ?? 0;
  const eb = input.edgeB ?? 0;
  const aEff = { ...a0, rating: a0.rating + ea };
  const bEff = { ...b0, rating: b0.rating + eb };
  const a1 = glickoUpdate(aEff, bEff, sA);
  const b1 = glickoUpdate(bEff, aEff, 1 - sA);

  const mov = MOV[input.method] ?? 1;
  const early = STOPPAGE.has(input.method) && input.round != null && input.round <= 3 ? RATING.earlyKo : 1;
  const stakes = input.stakes ?? 1;
  // the winner's change is scaled by how the bout ended; the loser's only shrinks (close decision), unless koLoserFull
  const win = mov * early * stakes;
  const lose = (RATING.koLoserFull ? mov * early : Math.min(mov, 1)) * stakes;
  const mA = sA === 1 ? win : sA === 0 ? lose : mov * stakes;
  const mB = sA === 0 ? win : sA === 1 ? lose : mov * stakes;

  return {
    a: { ...a1, rating: a0.rating + (a1.rating - aEff.rating) * mA },
    b: { ...b1, rating: b0.rating + (b1.rating - bEff.rating) * mB },
  };
}

/** Expected win probability for A vs B (uses both RDs). */
export function winProbability(a: RatingState, b: RatingState, edge = 0): number {
  const combined = Math.sqrt(a.rd ** 2 + b.rd ** 2) / SCALE;
  return 1 / (1 + Math.exp(-g(combined) * ((a.rating + edge - b.rating) / SCALE)));
}

/** Carry a rating into a heavier division. */
export function moveUpWeight(state: RatingState, baseline = 1500): RatingState {
  return {
    rating: baseline + (state.rating - baseline) * RATING.moveUpCarry,
    rd: Math.min(MAX_RD, state.rd + RATING.moveUpRd),
    vol: state.vol,
  };
}
