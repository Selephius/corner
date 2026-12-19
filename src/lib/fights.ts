import { getDreamFights, type Fighter } from "@/lib/data";
import { getUpcoming } from "@/lib/upcoming";
import { predictFight } from "@/lib/predict";

/** A fight with its own shareable page (/fight/<a>-vs-<b>/) and share card: a scheduled bout or a fans' dream fight. */
export interface FightPage {
  key: string; // "<slugA>-vs-<slugB>"
  a: Fighter;
  b: Fighter;
  rounds: number | null;
  date: string | null; // the scheduled date; null for a dream fight
  country: string | null;
}

export const fightKey = (a: string, b: string) => `${a}-vs-${b}`;

let cache: FightPage[] | null = null;
/** Every scheduled bout with both fighters rated, then the dream fights; each pair once, in either order. */
export function getFightPages(): FightPage[] {
  if (cache) return cache;
  const seen = new Set<string>();
  const out: FightPage[] = [];
  const add = (p: Omit<FightPage, "key">) => {
    const pair = [p.a.slug, p.b.slug].sort().join("|");
    if (p.a.slug === p.b.slug || seen.has(pair)) return;
    seen.add(pair);
    out.push({ key: fightKey(p.a.slug, p.b.slug), ...p });
  };
  for (const e of getUpcoming())
    for (const b of e.bouts)
      if (b.a.fighter && b.b.fighter) add({ a: b.a.fighter, b: b.b.fighter, rounds: b.rounds, date: e.date, country: b.country });
  for (const d of getDreamFights(20)) add({ a: d.a, b: d.b, rounds: null, date: null, country: null });
  return (cache = out);
}

export const getFightPage = (key: string) => getFightPages().find((p) => p.key === key) ?? null;

/** The same prediction the page shows: the scheduled date and venue count (home ground, age), a dream fight is neutral. */
export const predictFightPage = (p: FightPage) =>
  predictFight(p.a, p.b, p.rounds, p.date ? { date: p.date, country: p.country } : undefined);
