import { SPECIAL_BELTS, type SpecialBelt } from "@/data/special-belts";
import { getFighters, type BoutView, type Fighter } from "@/lib/data";

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
const DAY = 864e5;
const near = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) <= 2 * DAY;
const FLIP = { W: "L", L: "W", D: "D", NC: "NC" } as const;

export type BeltWinner = {
  name: string;
  slug: string | null; // CORNER profile, when we track the fighter
  bout: (Pick<BoutView, "result" | "method" | "round" | "location" | "country"> & { opponent: { name: string; slug: string | null } }) | null;
};
export type SpecialBeltView = SpecialBelt & { winners: BeltWinner[] };

function findFighter(name: string): Fighter | null {
  const k = fold(name);
  return (
    getFighters().find(
      (f) => fold(f.name) === k || f.aliases.some((a) => fold(a) === k) || (f.nick && fold(`${f.nick} ${f.name.split(" ").pop()}`) === k),
    ) ?? null
  );
}

function winner(name: string, date: string): BeltWinner {
  const f = findFighter(name);
  if (f) {
    const b = f.bouts.find((x) => near(x.date, date));
    return {
      name: f.name,
      slug: f.slug,
      bout: b ? { result: b.result, method: b.method, round: b.round, location: b.location, country: b.country, opponent: { name: b.opponent.name, slug: b.opponent.slug } } : null,
    };
  }
  // not tracked: maybe one of our fighters fought them that night
  const k = fold(name);
  for (const g of getFighters()) {
    const b = g.bouts.find((x) => near(x.date, date) && fold(x.opponent.name) === k);
    if (b)
      return {
        name,
        slug: null,
        bout: { result: FLIP[b.result], method: b.method, round: b.round, location: b.location, country: b.country, opponent: { name: g.name, slug: g.slug } },
      };
  }
  return { name, slug: null, bout: null };
}

export function getSpecialBelts(): SpecialBeltView[] {
  return [...SPECIAL_BELTS]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((b) => ({ ...b, winners: b.kind === "fight" ? b.recipients.map((r) => winner(r, b.date)) : [] }));
}
