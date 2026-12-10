import type { MatchupCard } from "@/components/MatchupsView";
import { record } from "@/components/ui";
import { getDreamFights, type Fighter } from "@/lib/data";

const slim = (f: Fighter) => ({ slug: f.slug, name: f.name, country: f.country, record: record(f.record), rating: f.rating, image: f.image?.src ?? null });

export const dreamFightCards = (): MatchupCard[] =>
  getDreamFights().map((d) => ({ id: d.id, divisions: d.divisions, stars: d.stars, pA: d.pA, tags: d.tags, a: slim(d.a), b: slim(d.b) }));
