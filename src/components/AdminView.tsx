"use client";
import { useCallback, useEffect, useState } from "react";
import { useAccount } from "@/components/Account";
import { matchResult, type PickResult } from "@/lib/pickMatch";
import { getSupabase } from "@/lib/supabase";

interface Row { id: number; kind: string; fighter_slug: string | null; payload: Record<string, string>; source_url: string; created_at: string }

/** Moderator desk (English only, not linked anywhere): approve or reject what fans sent. */
export function AdminView({ results }: { results: PickResult[] }) {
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
      <Results results={results} />
      <Reports />
      <h2 className="font-display text-2xl uppercase">Suggestions</h2>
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

/** Fills in the winners of picked fights from the site's bout data, so the tipster leaderboard can count them. */
function Results({ results }: { results: PickResult[] }) {
  const [open, setOpen] = useState<string[] | null>(null);
  const [note, setNote] = useState("");
  const load = useCallback(async () => {
    const sb = await getSupabase();
    const { data, error } = await sb.rpc("open_pick_keys");
    if (error) return setNote("Run supabase/migrations/0005_tipsters.sql first.");
    setOpen((data as string[]) ?? []);
  }, []);
  useEffect(() => { load().catch(() => {}); }, [load]);
  if (open === null) return note ? <p className="text-sm text-mute">{note}</p> : null;
  const found = open.flatMap((key) => {
    const r = matchResult(key, results);
    return r ? [{ fight_key: key, winner: r.won ?? "draw" }] : [];
  });
  async function record() {
    const sb = await getSupabase();
    const { data, error } = await sb.rpc("record_results", { rows: found });
    setNote(error ? error.message : `Recorded ${data} result(s).`);
    load();
  }
  return (
    <section className="space-y-2 border-b border-line pb-4">
      <h2 className="font-display text-2xl uppercase">Fight results</h2>
      <p className="text-sm text-mute">
        {open.length} past picked fight(s) without a result; {found.length} found in this build&apos;s bout data. The rest appear after the weekly refresh.
      </p>
      {found.length > 0 && <button type="button" onClick={record} className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold hover:border-mute">Record {found.length} result(s)</button>}
      {note && <p className="text-sm text-zinc-300">{note}</p>}
    </section>
  );
}

interface Reported { target: string; nickname: string | null; reports: number }

/** Nicknames fans reported on the leaderboard. */
function Reports() {
  const [rows, setRows] = useState<Reported[] | null>(null);
  const load = useCallback(async () => {
    const sb = await getSupabase();
    const { data, error } = await sb.rpc("reported_nicknames");
    setRows(error ? null : ((data as Reported[]) ?? []));
  }, []);
  useEffect(() => { load().catch(() => {}); }, [load]);
  if (rows === null) return null;
  async function act(who: string, action: "dismiss" | "clear" | "ban") {
    const sb = await getSupabase();
    await sb.rpc("moderate_nickname", { who, action });
    load();
  }
  return (
    <section className="space-y-2 border-b border-line pb-4">
      <h2 className="font-display text-2xl uppercase">Reported nicknames</h2>
      {rows.length === 0 && <p className="text-sm text-mute">Nothing reported.</p>}
      <ul className="divide-y divide-line">
        {rows.map((r) => (
          <li key={r.target} className="flex flex-wrap items-center gap-2 py-2 text-sm">
            <span className="flex-1 font-semibold">{r.nickname ?? "(removed)"}</span>
            <span className="text-xs text-mute">{r.reports}×</span>
            <button type="button" onClick={() => act(r.target, "dismiss")} className="rounded-lg border border-line px-2.5 py-1 text-xs hover:border-mute">Keep</button>
            <button type="button" onClick={() => act(r.target, "clear")} className="rounded-lg border border-line px-2.5 py-1 text-xs hover:border-mute">Remove nickname</button>
            <button type="button" onClick={() => act(r.target, "ban")} className="rounded-lg border border-blood/60 px-2.5 py-1 text-xs text-blood hover:bg-blood/10">Ban</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
