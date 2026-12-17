"use client";
import { useEffect, useState } from "react";
import { useAccount } from "@/components/Account";
import { useI18n } from "@/i18n/client";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/site";
import { getSupabase } from "@/lib/supabase";

interface Row { nickname: string; hits: number; decided: number }

/** Public leaderboard of fans who chose to be on it. Read through the open function: no library for anonymous visitors. Hidden while empty. */
export function TipsterBoard() {
  const { t } = useI18n();
  const B = t.account.board;
  const acc = useAccount();
  const [rows, setRows] = useState<Row[]>([]);
  const [reported, setReported] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch(`${SUPABASE_URL}/rest/v1/rpc/tipster_board`, { method: "POST", headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" }, body: "{}" })
      .then((r) => (r.ok ? r.json() : []))
      .then((d: Row[]) => setRows(Array.isArray(d) ? d.slice(0, 20) : []))
      .catch(() => {});
  }, []);
  if (!rows.length) return null;

  async function report(nick: string) {
    const sb = await getSupabase();
    const { error } = await sb.rpc("report_nickname", { nick });
    if (!error) setReported((s) => new Set(s).add(nick));
  }

  return (
    <section className="border-t border-line pt-6">
      <h2 className="font-display text-2xl uppercase">{B.h}</h2>
      <p className="mt-1 max-w-2xl text-sm text-mute">{B.intro}</p>
      <ol className="mt-3 max-w-xl divide-y divide-line border-y border-line">
        {rows.map((r, i) => (
          <li key={r.nickname} className="flex items-baseline gap-3 py-2 text-sm">
            <span className="w-6 shrink-0 text-right font-display text-lg text-mute">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate font-semibold">{r.nickname}</span>
            <span className="shrink-0 tabular-nums text-zinc-300">
              {B.score.replace("{hit}", String(r.hits)).replace("{n}", String(r.decided)).replace("{pct}", String(Math.round((r.hits / r.decided) * 100)))}
            </span>
            {acc?.user && (
              reported.has(r.nickname)
                ? <span className="w-20 shrink-0 text-right text-xs text-mute">{B.reported}</span>
                : <button type="button" onClick={() => report(r.nickname)} aria-label={`${B.report}: ${r.nickname}`} className="w-20 shrink-0 text-right text-xs text-mute underline-offset-2 hover:text-white hover:underline">{B.report}</button>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
