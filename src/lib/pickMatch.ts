import { slug } from "@/lib/supabase";

/** A finished bout between two tracked fighters; `won` is the side that won ("a" = first named), null for a draw. */
export interface PickResult { pair: string; date: string; a: string; b: string; won: "a" | "b" | null }

const dayDiff = (x: string, y: string) => Math.abs(Date.parse(x) - Date.parse(y)) / 864e5;
const last = (n: string) => slug(n).split("-").pop()!;

/**
 * The result of the fight behind a pick key ("2026-12-19:devin-haney-liam-paro"), from the site's bout data.
 * The bout date may differ by a day or two from the schedule, and the schedule may spell a name differently,
 * so exact names come first, then both surnames in the right order. `results` holds every bout in both orders.
 */
export function matchResult(key: string, results: PickResult[]) {
  const date = key.slice(0, 10);
  const pair = key.slice(11);
  const near = results.filter((x) => dayDiff(x.date, date) <= 2);
  return (
    near.find((x) => x.pair === pair) ??
    near.find((x) => {
      const a = `${last(x.a)}-`, b = `-${last(x.b)}`;
      return pair.endsWith(b) && pair.includes(a) && pair.indexOf(a) < pair.length - b.length;
    }) ??
    null
  );
}
