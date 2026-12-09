/**
 * Data access layer. Today it computes everything from the demo seed in memory;
 * swap these functions for Supabase queries (see supabase/migrations) later —
 * pages only talk to this module.
 */
import { BOUTS, DATA_AS_OF, FIGHTERS, ORGANIZATIONS, type OrgCode, UPCOMING, WEIGHT_CLASSES, type SeedBout, type SeedFighter } from "@/data/seed";
import { DEFAULT_STATE, moveUpWeight, rateBout, winProbability, type Method, type RatingState } from "@/lib/rating/glicko2";

export const AS_OF = DATA_AS_OF;
export { WEIGHT_CLASSES, ORGANIZATIONS };
export type { OrgCode };

const DAY = 86_400_000;
const days = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / DAY;
const monthsAgo = (iso: string, n: number) => {
  const d = new Date(iso);
  d.setUTCMonth(d.getUTCMonth() - n);
  return d.toISOString().slice(0, 10);
};

export interface RatingPoint {
  date: string;
  rating: number;
  rd: number;
  change: number;
  opponent?: string;
  opponentSlug?: string;
  result?: "W" | "L" | "D";
  method?: Method;
}

export interface BoutView {
  id: string;
  date: string;
  event: string;
  city: string;
  country: string;
  division: string;
  method: Method;
  round?: number;
  rounds: number;
  titleFight: boolean;
  /** from the perspective of the fighter being viewed */
  result: "W" | "L" | "D";
  opponent: { slug: string; name: string; country: string };
  ratingBefore: number;
  ratingAfter: number;
}

export interface Fighter extends Omit<SeedFighter, "seed"> {
  name: string;
  sex: "M" | "F";
  age: number | null;
  status: "Active" | "Inactive" | "Retired";
  rating: number;
  rd: number;
  vol: number;
  history: RatingPoint[];
  bouts: BoutView[]; // newest first
  form: ("W" | "L" | "D")[]; // last 5, newest first
  koPct: number;
  lastFight: string | null;
}

const STATUS_OVERRIDE: Record<string, Fighter["status"]> = {
  "tyson-fury": "Retired",
};
const LAST_FIGHT_OVERRIDE: Record<string, string> = {
  "errol-spence-jr": "2023-07-29",
};

const divIndex = (slug: string) => WEIGHT_CLASSES.findIndex((w) => w.slug === slug);

function ageOn(dob: string | undefined, on: string) {
  if (!dob) return null;
  const a = new Date(dob);
  const b = new Date(on);
  let y = b.getUTCFullYear() - a.getUTCFullYear();
  if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) y--;
  return y;
}

// ───────────────────────────────────────── build (runs once per server process)
function build() {
  const bySlug = new Map(FIGHTERS.map((f) => [f.slug, f]));
  const state = new Map<string, RatingState>();
  const lastDate = new Map<string, string>();
  const lastDiv = new Map<string, string>();
  const history = new Map<string, RatingPoint[]>();
  const bouts = new Map<string, BoutView[]>();

  for (const f of FIGHTERS) {
    state.set(f.slug, { ...DEFAULT_STATE, rating: f.seed, rd: 80 });
    history.set(f.slug, []);
    bouts.set(f.slug, []);
  }

  const sorted = [...BOUTS].sort((x, y) => x.date.localeCompare(y.date));
  sorted.forEach((b: SeedBout, i) => {
    for (const s of [b.a, b.b]) {
      if (!bySlug.has(s)) throw new Error(`Unknown fighter in bout: ${s}`);
      const prev = lastDiv.get(s) ?? bySlug.get(s)!.division;
      // Moving up in weight: only part of the rating carries over.
      if (divIndex(b.division) > divIndex(prev) && b.division !== "women") {
        state.set(s, moveUpWeight(state.get(s)!));
      }
      if (history.get(s)!.length === 0) {
        const st = state.get(s)!;
        history.get(s)!.push({ date: monthsAgo(b.date, 6), rating: st.rating, rd: st.rd, change: 0 });
      }
    }
    const A0 = state.get(b.a)!;
    const B0 = state.get(b.b)!;
    const out = rateBout({
      a: A0,
      b: B0,
      outcome: b.winner === "Draw" ? "Draw" : b.winner,
      method: b.method,
      daysSinceLastA: lastDate.has(b.a) ? days(lastDate.get(b.a)!, b.date) : 0,
      daysSinceLastB: lastDate.has(b.b) ? days(lastDate.get(b.b)!, b.date) : 0,
    });

    const id = `${b.date}-${b.a}-${b.b}`;
    const side = (me: string, opp: string, before: RatingState, after: RatingState, res: "W" | "L" | "D") => {
      const o = bySlug.get(opp)!;
      history.get(me)!.push({
        date: b.date,
        rating: after.rating,
        rd: after.rd,
        change: after.rating - before.rating,
        opponent: `${o.first} ${o.last}`,
        opponentSlug: opp,
        result: res,
        method: b.method,
      });
      bouts.get(me)!.unshift({
        id,
        date: b.date,
        event: b.event,
        city: b.city,
        country: b.country,
        division: b.division,
        method: b.method,
        round: b.round,
        rounds: b.rounds,
        titleFight: !!b.titleFight,
        result: res,
        opponent: { slug: opp, name: `${o.first} ${o.last}`, country: o.country },
        ratingBefore: before.rating,
        ratingAfter: after.rating,
      });
      state.set(me, after);
      lastDate.set(me, b.date);
      lastDiv.set(me, b.division);
    };
    const rA = b.winner === "Draw" ? "D" : b.winner === "A" ? "W" : "L";
    const rB = rA === "W" ? "L" : rA === "L" ? "W" : "D";
    side(b.a, b.b, A0, out.a, rA);
    side(b.b, b.a, B0, out.b, rB);
    void i;
  });

  const fighters: Fighter[] = FIGHTERS.map(({ seed, ...f }) => {
    const st = state.get(f.slug)!;
    const lf = LAST_FIGHT_OVERRIDE[f.slug] ?? lastDate.get(f.slug) ?? null;
    let status: Fighter["status"] = STATUS_OVERRIDE[f.slug] ?? "Active";
    if (status === "Active" && LAST_FIGHT_OVERRIDE[f.slug] && days(lf!, AS_OF) > 548) status = "Inactive";
    const hist = history.get(f.slug)!;
    if (hist.length === 0) hist.push({ date: monthsAgo(AS_OF, 12), rating: seed, rd: 80, change: 0 });
    hist.push({ date: AS_OF, rating: st.rating, rd: st.rd, change: 0 });
    const fb = bouts.get(f.slug)!;
    return {
      ...f,
      name: `${f.first} ${f.last}`,
      sex: f.sex ?? "M",
      age: ageOn(f.dob, AS_OF),
      status,
      rating: st.rating,
      rd: st.rd,
      vol: st.vol,
      history: hist,
      bouts: fb,
      form: fb.slice(0, 5).map((x) => x.result),
      koPct: f.record[0] ? Math.round((f.record[3] / f.record[0]) * 100) : 0,
      lastFight: lf,
    };
  });

  return { fighters, bySlug: new Map(fighters.map((f) => [f.slug, f])) };
}

const DB = build();

// ───────────────────────────────────────── queries
export const getFighters = () => DB.fighters;
export const getFighter = (slug: string) => DB.bySlug.get(slug) ?? null;

/** Rating of a fighter on a given date (last history point on or before it). */
function ratingAt(f: Fighter, date: string) {
  let r = f.history[0].rating;
  for (const p of f.history) if (p.date <= date) r = p.rating;
  return r;
}

export type RankingKey = string; // weight-class slug | "p4p"

export interface RankingRow {
  rank: number;
  movement: number | null; // + = moved up vs 6 months ago, null = new entry
  fighter: Fighter;
}

function pool(key: RankingKey) {
  const active = DB.fighters.filter((f) => f.status === "Active");
  if (key === "p4p") return active.filter((f) => f.sex === "M");
  return active.filter((f) => f.division === key);
}

export function getRankings(key: RankingKey, limit = 100): RankingRow[] {
  const list = pool(key);
  const now = [...list].sort((a, b) => b.rating - a.rating);
  const past = monthsAgo(AS_OF, 6);
  const before = [...list].sort((a, b) => ratingAt(b, past) - ratingAt(a, past)).map((f) => f.slug);
  return now.slice(0, limit).map((f, i) => {
    const prev = before.indexOf(f.slug);
    return { rank: i + 1, movement: prev === -1 ? null : prev - i, fighter: f };
  });
}

export function getBiggestMovers(n = 6) {
  const from = monthsAgo(AS_OF, 12);
  return DB.fighters
    .map((f) => ({ fighter: f, change: f.rating - ratingAt(f, from) }))
    .filter((x) => Math.abs(x.change) >= 1)
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, n);
}

export function getChampions() {
  return DB.fighters
    .filter((f) => f.titles?.length && f.status === "Active")
    .sort((a, b) => (a.sex === b.sex ? divIndex(b.division) - divIndex(a.division) : a.sex === "M" ? -1 : 1));
}

export function getUpcoming() {
  return UPCOMING.map((u) => {
    const a = DB.bySlug.get(u.a)!;
    const b = DB.bySlug.get(u.b)!;
    const pA = winProbability({ rating: a.rating, rd: a.rd, vol: a.vol }, { rating: b.rating, rd: b.rd, vol: b.vol });
    // stars: combined quality of both fighters, 1–5
    const combined = (a.rating + b.rating) / 2;
    const stars = Math.max(1, Math.min(5, Math.round((combined - 1600) / 50)));
    return { ...u, id: `${u.date}-${u.a}-${u.b}`, fighterA: a, fighterB: b, pA, stars };
  });
}

export function compare(aSlug: string, bSlug: string) {
  const a = getFighter(aSlug);
  const b = getFighter(bSlug);
  if (!a || !b) return null;
  const pA = winProbability({ rating: a.rating, rd: a.rd, vol: a.vol }, { rating: b.rating, rd: b.rd, vol: b.vol });
  const oppsA = new Map(a.bouts.map((x) => [x.opponent.slug, x]));
  const common = b.bouts
    .filter((x) => oppsA.has(x.opponent.slug) && x.opponent.slug !== a.slug)
    .map((x) => ({ opponent: x.opponent, a: oppsA.get(x.opponent.slug)!, b: x }));
  const h2h = a.bouts.filter((x) => x.opponent.slug === b.slug);
  return { a, b, pA, common, h2h };
}

export const divisionName = (slug: string) =>
  slug === "p4p" ? "Pound-for-Pound" : WEIGHT_CLASSES.find((w) => w.slug === slug)?.name ?? slug;

/** Lightweight index for the ⌘K palette (sent to the client). */
export function searchIndex() {
  return [
    ...DB.fighters.map((f) => ({
      kind: "fighter" as const,
      href: `/fighters/${f.slug}`,
      label: f.name,
      sub: `${divisionName(f.division)} · ${f.country}`,
      terms: [f.name, f.nick ?? "", ...(f.aliases ?? [])].join(" ").toLowerCase(),
    })),
    ...WEIGHT_CLASSES.map((w) => ({
      kind: "division" as const,
      href: `/rankings/${w.slug}`,
      label: w.name,
      sub: "Rankings",
      terms: w.name.toLowerCase(),
    })),
  ];
}
export type SearchItem = ReturnType<typeof searchIndex>[number];

export const getOrganization = (code: string) => ORGANIZATIONS.find((o) => o.code === code.toUpperCase()) ?? null;

/** Champion of one organization in every division (null = vacant / not in dataset). */
export function getOrgChampions(code: OrgCode) {
  return WEIGHT_CLASSES.map((w) => ({
    division: w,
    champion: DB.fighters.find((f) => f.division === w.slug && f.status === "Active" && f.titles?.includes(code)) ?? null,
  })).reverse();
}
