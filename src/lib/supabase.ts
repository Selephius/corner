import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/site";

let client: Promise<SupabaseClient> | null = null;
/** The library is loaded only when someone signs in or comes back signed in: anonymous visitors never download it. */
export const getSupabase = () =>
  (client ??= import("@supabase/supabase-js").then(({ createClient }) => createClient(SUPABASE_URL, SUPABASE_KEY)));

/** Where supabase-js keeps the session in the browser. */
export const SESSION_KEY = `sb-${new URL(SUPABASE_URL).hostname.split(".")[0]}-auth-token`;

export const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Stable id of a scheduled fight: "2026-12-19:devin-haney-liam-paro". */
export const fightKey = (date: string, a: string, b: string) => `${date}:${slug(a)}-${slug(b)}`;

export type Totals = Record<string, { a: number; b: number }>;
/** Public totals (who fans picked) through the open function; no sign-in and no library needed. */
export async function pickTotals(keys: string[]): Promise<Totals> {
  if (!keys.length) return {};
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/pick_totals`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ keys }),
    });
    if (!r.ok) return {};
    const rows: { fight_key: string; a: number; b: number }[] = await r.json();
    return Object.fromEntries(rows.map((x) => [x.fight_key, { a: Number(x.a), b: Number(x.b) }]));
  } catch {
    return {};
  }
}
