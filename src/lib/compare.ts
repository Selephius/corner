// Client-safe comparison logic (no dataset import).
import { winProbability } from "@/lib/rating/glicko2";
import { matchupEdge } from "@/lib/rating/edge";
import type { BoutView, Fighter, Opponent } from "@/lib/data";

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
const oppKey = (o: Opponent) => o.slug ?? o.wikiUrl ?? fold(o.name);

export type CompareFighter = Pick<Fighter, "slug" | "rating" | "rd" | "vol" | "dob" | "country"> & { bouts: BoutView[] };

export function compareFighters<F extends CompareFighter>(a: F, b: F) {
  const pA = winProbability(a, b, matchupEdge(a, b)); // neutral venue, today
  const oppsA = new Map(a.bouts.filter((x) => x.opponent.slug !== b.slug).map((x) => [oppKey(x.opponent), x]));
  const common = b.bouts
    .filter((x) => oppsA.has(oppKey(x.opponent)) && x.opponent.slug !== a.slug)
    .map((x) => ({ opponent: x.opponent, a: oppsA.get(oppKey(x.opponent))!, b: x }));
  const h2h = a.bouts.filter((x) => x.opponent.slug === b.slug);
  return { a, b, pA, common, h2h };
}
