import type { TableRow } from "@/components/RankingsTable";
import type { RankingRow } from "@/lib/data";
import { record } from "@/components/ui";

export const toRows = (rows: RankingRow[]): TableRow[] =>
  rows.map(({ rank, movement, fighter: f }) => ({
    rank,
    movement,
    slug: f.slug,
    name: f.name,
    nick: f.nick,
    country: f.country,
    age: f.age,
    division: f.division,
    record: record(f.record),
    koPct: f.koPct,
    rating: f.rating,
    rd: f.rd,
    form: f.form,
    titles: f.titles,
    regional: f.regional,
    image: f.image?.src ?? null,
  }));
