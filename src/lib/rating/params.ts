/**
 * Every tunable number of the rating model in one place.
 * `scripts/eval-rating.mjs` replays all past bouts with different values and scores the predictions,
 * so a change is kept only when it predicts past fights better. Change values here, not in the code.
 *
 * Tuned 2026-12 on 566 bouts between tracked fighters: log loss 0.643 → 0.597, right calls 63 % → 69 %,
 * better both before and after 2019, and removing any one change makes it worse. Tried and dropped (made predictions worse): a smaller loss for being
 * stopped (koLoserFull false), less weight for 4–6 round bouts (shortBoutStakes < 1). tau changes nothing.
 */
export const RATING = {
  /** Every fighter's first rating and uncertainty. */
  startRating: 1400,
  startRd: 300,
  /** Glicko-2 system constant: how fast volatility may change. */
  tau: 0.5,
  /** Uncertainty growth per month without a fight. */
  rdGrowthPerMonth: 30,
  /** Rating change multipliers by how the bout ended (applied to the winner; see koLoserFull). */
  mov: { KO: 1.15, TKO: 1.15, RTD: 1.15, UD: 1.0, PTS: 1.0, TD: 0.9, SD: 0.85, MD: 0.85, DQ: 0.75, Draw: 1.0, NC: 0 } as Record<string, number>,
  /** true: the loser of a stoppage also loses ×mov (old behaviour); false: the loser's change is not enlarged. */
  koLoserFull: true,
  /** Extra multiplier for a stoppage in rounds 1–3 (more dominant than a late one). 1 = off. */
  earlyKo: 1.15,
  /** Share of rating carried into a heavier division. */
  moveUpCarry: 0.95,
  moveUpRd: 40,
  /** Multipliers for what was at stake. */
  regionalStakes: 1.1,
  worldStakes: 1.2,
  /** Bouts scheduled for 6 rounds or fewer (prospect fights). */
  shortBoutStakes: 1,
  /** Opponents without a profile. */
  stubRd: 100,
  /** Opponents without a profile met by 2+ tracked fighters get a real, updated rating instead of a fixed guess. */
  sharedOpponents: true,
  /** Rating points a fighter is worth at home (bout in his own country). 0 = off. */
  homeEdge: 50,
  /** Points per year of age above ageFrom (predictions and the expected result, not the stored rating). 0 = off. */
  agePerYear: 12,
  ageFrom: 32,
};

export type RatingParams = typeof RATING;
