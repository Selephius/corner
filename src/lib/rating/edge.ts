// Client-safe: how much home ground and age add to or take from a fighter on a given day.
// The same rule is used in the replay of past bouts (data.ts), so predictions match what was tested.
import { RATING } from "./params";

export interface EdgeFighter {
  dob?: string | null;
  country?: string | null;
}

function ageOn(dob: string, on: string) {
  const a = new Date(dob);
  const b = new Date(on);
  let y = b.getUTCFullYear() - a.getUTCFullYear();
  if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) y--;
  return y;
}

/** Rating points for one fighter: + at home, − for each year past RATING.ageFrom. */
export function edge(f: EdgeFighter, date: string, boutCountry?: string | null) {
  let e = 0;
  if (RATING.homeEdge && f.country && boutCountry && f.country === boutCountry) e += RATING.homeEdge;
  if (RATING.agePerYear && f.dob) {
    const age = ageOn(f.dob, date);
    if (age > RATING.ageFrom) e -= RATING.agePerYear * (age - RATING.ageFrom);
  }
  return e;
}

/** A's edge over B (rating points) for a bout on `date` (default today) in `country` (unknown = neutral). */
export function matchupEdge(a: EdgeFighter, b: EdgeFighter, opts: { date?: string; country?: string | null } = {}) {
  const date = opts.date ?? new Date().toISOString().slice(0, 10);
  return edge(a, date, opts.country) - edge(b, date, opts.country);
}
