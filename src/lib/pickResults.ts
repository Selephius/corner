import { getFighters } from "@/lib/data";
import type { PickResult } from "@/lib/pickMatch";
import { slug } from "@/lib/supabase";

/** Recent bouts of tracked fighters (the opponent may have no profile) (fan picks started in 2026), in both name orders. Build time only. */
export function pickResults(): PickResult[] {
  const out: PickResult[] = [];
  for (const f of getFighters())
    for (const b of f.bouts) {
      if (b.date < "2026-01-01") break; // newest first
      if ((b.opponent.slug && f.slug > b.opponent.slug) || (b.result !== "W" && b.result !== "L" && b.result !== "D")) continue;
      const won = b.result === "W" ? "a" : b.result === "L" ? "b" : null;
      out.push({ pair: `${slug(f.name)}-${slug(b.opponent.name)}`, date: b.date, a: f.name, b: b.opponent.name, won });
      out.push({ pair: `${slug(b.opponent.name)}-${slug(f.name)}`, date: b.date, a: b.opponent.name, b: f.name, won: won && (won === "a" ? "b" : "a") });
    }
  return out;
}
