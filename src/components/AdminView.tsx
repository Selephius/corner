"use client";
import { useCallback, useEffect, useState } from "react";
import { useAccount } from "@/components/Account";
import { getSupabase } from "@/lib/supabase";

interface Row { id: number; kind: string; fighter_slug: string | null; payload: Record<string, string>; source_url: string; created_at: string }

/** Moderator desk (English only, not linked anywhere): approve or reject what fans sent. */
export function AdminView() {
  const acc = useAccount();
  const [mod, setMod] = useState<boolean | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [approved, setApproved] = useState(0);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const sb = await getSupabase();
    const a = await sb.from("admins").select("user_id");
    if (!a.data?.length) return setMod(false);
    setMod(true);
    const p = await sb.from("suggestions").select("id, kind, fighter_slug, payload, source_url, created_at").eq("status", "pending").order("id");
    setRows((p.data as Row[]) ?? []);
    const n = await sb.from("suggestions").select("id", { count: "exact", head: true }).eq("status", "approved");
    setApproved(n.count ?? 0);
  }, []);
  useEffect(() => { if (acc?.user) load().catch(() => setMod(false)); }, [acc?.user, load]);

  async function decide(id: number, status: "approved" | "rejected") {
    setErr("");
    const sb = await getSupabase();
    const { error } = await sb.from("suggestions").update({ status, decided_at: new Date().toISOString() }).eq("id", id);
    if (error) return setErr(error.message);
    setRows((r) => r.filter((x) => x.id !== id));
    if (status === "approved") setApproved((n) => n + 1);
  }

  if (!acc || !acc.ready) return <p className="text-mute">Loading…</p>;
  if (!acc.user) return <button type="button" onClick={acc.openSignIn} className="rounded-lg bg-canvas px-5 py-2.5 font-semibold text-ink">Sign in</button>;
  if (mod === null) return <p className="text-mute">Loading…</p>;
  if (!mod) return <p className="text-mute">This account is not a moderator.</p>;
  return (
    <div className="space-y-4">
      <p className="text-sm text-mute">{rows.length} waiting · {approved} approved so far. Facts are applied automatically at the next weekly refresh; fights, missing boxers and photos are handled by hand.</p>
      {err && <p className="text-sm text-blood" role="alert">{err}</p>}
      <ul className="divide-y divide-line border-y border-line">
        {rows.map((r) => (
          <li key={r.id} className="space-y-2 py-3 text-sm">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-semibold uppercase">{r.kind}</span>
              {r.fighter_slug && <a href={`../fighters/${r.fighter_slug}/`} className="underline" target="_blank" rel="noopener noreferrer">{r.fighter_slug}</a>}
              <span className="text-xs text-mute">{new Date(r.created_at).toLocaleString("en")}</span>
            </div>
            <pre className="whitespace-pre-wrap break-words rounded bg-ink p-2 text-xs text-zinc-300">{JSON.stringify(r.payload)}</pre>
            <a href={r.source_url} className="block break-all text-xs underline" target="_blank" rel="noopener noreferrer nofollow">{r.source_url}</a>
            <div className="flex gap-2">
              <button type="button" onClick={() => decide(r.id, "approved")} className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold hover:border-mute">Approve</button>
              <button type="button" onClick={() => decide(r.id, "rejected")} className="rounded-lg border border-blood/60 px-3 py-1.5 text-xs font-semibold text-blood hover:bg-blood/10">Reject</button>
            </div>
          </li>
        ))}
        {rows.length === 0 && <li className="py-3 text-sm text-mute">Nothing waiting.</li>}
      </ul>
    </div>
  );
}
