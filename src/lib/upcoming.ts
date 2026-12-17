import UPCOMING from "@/data/upcoming.json";
import { findFighterByName, type Fighter } from "@/lib/data";
import { winProbability } from "@/lib/rating/glicko2";
import { matchupEdge } from "@/lib/rating/edge";
import { countryOfPlace } from "@/lib/places";

export interface UpcomingSide { name: string; fighter: Fighter | null }
export interface UpcomingBout {
  a: UpcomingSide;
  b: UpcomingSide;
  rounds: number | null;
  division: string | null;
  belts: string[];
  interim: boolean;
  vacant: boolean;
  title: boolean;
  pA: number | null; // chance of a winning, when both are rated (home ground and age included)
  date: string;
  country: string | null; // ISO code of the venue's country, when the place names one
  score: number; // how big the fight is, for picking headliners
}
export interface UpcomingEvent { date: string; place: string; tv: string | null; bouts: UpcomingBout[]; score: number }

export const UPCOMING_SOURCE = UPCOMING.source;
export const UPCOMING_FETCHED = UPCOMING.fetchedAt;

function boutScore(b: Omit<UpcomingBout, "score">) {
  const r = [b.a.fighter, b.b.fighter].reduce((s, f) => s + (f ? f.rating - 1400 + f.fame * 300 : 0), 0);
  return r + (b.title ? 400 + 100 * b.belts.length : 0) - (b.interim ? 250 : 0);
}

/** Events from the build date on, biggest bout first inside each card. */
export function getUpcoming(from = new Date().toISOString().slice(0, 10)): UpcomingEvent[] {
  return UPCOMING.events
    .filter((e) => e.date >= from)
    .map((e) => {
      const country = countryOfPlace(e.place);
      const bouts = e.bouts.map((x) => {
        const a = { name: x.a, fighter: findFighterByName(x.a) };
        const b = { name: x.b, fighter: /^tba$/i.test(x.b) ? null : findFighterByName(x.b) };
        const base = {
          a, b, rounds: x.rounds, division: x.division, belts: x.belts, interim: x.interim, vacant: x.vacant, title: x.title, date: e.date, country,
          pA: a.fighter && b.fighter ? winProbability(a.fighter, b.fighter, matchupEdge(a.fighter, b.fighter, { date: e.date, country })) : null,
        };
        return { ...base, score: boutScore(base) };
      });
      // ESPN lists the main event first; keep it there unless a later bout is clearly bigger (title vs. non-title)
      const [main, ...rest] = bouts;
      const sorted = rest.sort((x, y) => y.score - x.score);
      const top = sorted[0] && sorted[0].score > main.score + 300 ? [sorted.shift()!, main, ...sorted] : [main, ...sorted];
      return { date: e.date, place: e.place, tv: e.tv, bouts: top, score: Math.max(...bouts.map((x) => x.score)) };
    })
    .sort((x, y) => x.date.localeCompare(y.date) || y.score - x.score);
}
