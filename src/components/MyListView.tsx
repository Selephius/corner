"use client";
import { useEffect, useState } from "react";
import Link from "@/components/Link";
import { Avatar } from "@/components/ui";
import { useAccount } from "@/components/Account";
import { surname } from "@/components/Prediction";
import { useI18n } from "@/i18n/client";
import { matchResult, type PickResult } from "@/lib/pickMatch";
import { getSupabase } from "@/lib/supabase";

export interface ListFighter { slug: string; name: string; img: string | null; sub: string }
export interface ListFight { key: string; date: string; a: string; b: string }
type Status = "wait" | "hit" | "miss" | "void";

/** Turns a stored pick into names and a status. */
function judge(key: string, side: "a" | "b", fights: ListFight[], results: PickResult[]) {
  const date = key.slice(0, 10);
  const r = matchResult(key, results);
  if (r) return { key, date, a: r.a, b: r.b, side, status: (r.won === null ? "void" : r.won === side ? "hit" : "miss") as Status };
  const f = fights.find((x) => x.key === key);
  return f ? { key, date, a: f.a, b: f.b, side, status: "wait" as Status } : null;
}

/** The signed-in visitor's own list: followed fighters, fight picks, and the way to delete the account. */
export function MyListView({ fighters, fights, results, next }: { fighters: ListFighter[]; fights: ListFight[]; results: PickResult[]; next: Record<string, { date: string; vs: string }> }) {
  const { t, href, date } = useI18n();
  const A = t.account;
  const acc = useAccount();
  const [err, setErr] = useState<"data" | "delete" | null>(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!acc || !acc.ready) return <p className="text-mute">{A.loading}</p>;
  if (!acc.user)
    return (
      <div className="space-y-4">
        <p className="text-zinc-300">{A.signedOut}</p>
        {/* what an account gives, so the empty page is an invitation */}
        <ul className="max-w-xl">
          {[A.perkWatch, A.perkPicks, A.perkScore].map((x) => (
            <li key={x} className="border-t border-line py-2.5 text-sm text-zinc-300">{x}</li>
          ))}
        </ul>
        <button type="button" onClick={acc.openSignIn} className="rounded-lg bg-canvas px-5 py-2.5 font-semibold text-ink hover:bg-white">{A.signIn}</button>
      </div>
    );

  const followed = fighters.filter((f) => acc.watch.has(f.slug));
  const picked = Object.entries(acc.picks)
    .map(([key, side]) => judge(key, side, fights, results))
    .filter((p) => p !== null)
    .sort((x, y) => (x.status === "wait" ? 0 : 1) - (y.status === "wait" ? 0 : 1) || (x.status === "wait" ? x.date.localeCompare(y.date) : y.date.localeCompare(x.date)));
  const hits = picked.filter((p) => p.status === "hit").length;
  const decided = picked.filter((p) => p.status === "hit" || p.status === "miss").length;
  const mark: Record<Status, { text: string; cls: string }> = {
    wait: { text: A.status.wait, cls: "text-mute" },
    hit: { text: A.status.hit, cls: "text-canvas" },
    miss: { text: A.status.miss, cls: "text-zinc-400" },
    void: { text: A.status.void, cls: "text-mute" },
  };

  /** Everything the account holds, read fresh from the database, as a JSON file. */
  async function download() {
    setErr(null);
    try {
      const sb = await getSupabase();
      const uid = acc!.user!.id;
      const [w, p, s, pr] = await Promise.all([
        sb.from("watchlist").select("*"),
        sb.from("picks").select("*"),
        sb.from("suggestions").select("kind, fighter_slug, payload, source_url, status, created_at, decided_at").eq("user_id", uid),
        sb.from("profiles").select("nickname, public_board, created_at").maybeSingle(),
      ]);
      if (w.error || p.error) throw w.error ?? p.error;
      const data = { exported: new Date().toISOString(), email: acc!.user!.email, watchlist: w.data, picks: p.data, suggestions: s.data ?? [], profile: pr.data ?? null };
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      const link = Object.assign(document.createElement("a"), { href: url, download: "corner-my-data.json" });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setErr("data");
    }
  }

  async function remove() {
    setErr(null);
    setBusy(true);
    try {
      const sb = await getSupabase();
      const { error } = await sb.rpc("delete_my_account");
      if (error) throw error;
      await acc!.signOut();
    } catch {
      setErr("delete");
    }
    setBusy(false);
  }

  return (
    <div className="space-y-10">
      <section>
        <h2 className="font-display text-2xl uppercase">{A.followedH}</h2>
        {followed.length === 0 ? (
          <p className="mt-2 text-sm text-mute">{A.followedNone}</p>
        ) : (
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {followed.map((f) => (
              <li key={f.slug} className="flex items-center gap-3 py-2.5">
                <Link href={href(`/fighters/${f.slug}`)} className="flex min-w-0 flex-1 items-center gap-3 hover:text-blood">
                  <Avatar name={f.name} image={f.img} size={40} className="shrink-0" />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{f.name}</span>
                    <span className="block truncate text-xs text-mute">{f.sub}</span>
                    {next[f.slug] && (
                      <span className="block text-xs text-zinc-300">
                        {A.nextFight.replace("{date}", date(next[f.slug].date)).replace("{name}", next[f.slug].vs)}
                      </span>
                    )}
                  </span>
                </Link>
                <button type="button" onClick={() => acc.toggleWatch(f.slug)} aria-label={`${A.unfollow}: ${f.name}`} className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:border-blood hover:text-blood">{A.unfollow}</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl uppercase">{A.picksH}</h2>
        {picked.length === 0 ? (
          <p className="mt-2 text-sm text-mute">{A.picksNone}</p>
        ) : (
          <>
            {decided > 0 && (
              <p className="mt-2 text-sm text-zinc-300">
                {A.score.replace("{hit}", String(hits)).replace("{n}", String(decided)).replace("{pct}", String(Math.round((hits / decided) * 100)))}
              </p>
            )}
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {picked.map((f) => (
                <li key={f.key} className="flex items-baseline gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{surname(f.a)} <span className="font-normal text-mute">{t.common.vs}</span> {surname(f.b)}</div>
                    <div className="text-xs text-mute">
                      {date(f.date)} · {A.pickedOf.replace("{name}", surname(f.side === "a" ? f.a : f.b))}
                    </div>
                  </div>
                  <span className={`shrink-0 text-sm font-semibold ${mark[f.status].cls}`}>{mark[f.status].text}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <ProfileSettings />

      <section>
        <h2 className="font-display text-2xl uppercase">{A.dataH}</h2>
        <p className="mt-2 text-sm text-mute">{A.dataText}</p>
        <button type="button" onClick={download} className="mt-3 rounded-lg border border-line px-4 py-2 text-sm font-semibold text-zinc-200 hover:border-canvas hover:text-canvas">{A.dataButton}</button>
        {err === "data" && <p className="mt-2 text-sm text-blood" role="alert">{A.dataError}</p>}
      </section>

      <section>
        <h2 className="font-display text-2xl uppercase">{A.dangerH}</h2>
        <p className="mt-2 text-sm text-mute">{A.dangerText}</p>
        {!asking ? (
          <button type="button" onClick={() => setAsking(true)} className="mt-3 rounded-lg border border-blood/60 px-4 py-2 text-sm font-semibold text-blood hover:bg-blood/10">{A.deleteButton}</button>
        ) : (
          <div role="alertdialog" aria-labelledby="del-q" className="mt-3 rounded-lg border border-blood/60 p-4">
            <p id="del-q" className="font-semibold">{A.deleteConfirm}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={remove} disabled={busy} className="rounded-lg bg-blood px-4 py-2 text-sm font-semibold text-canvas hover:bg-blood/85 disabled:opacity-60">{A.deleteYes}</button>
              <button type="button" onClick={() => setAsking(false)} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-zinc-300 hover:border-canvas">{A.deleteNo}</button>
            </div>
          </div>
        )}
        {err === "delete" && <p className="mt-2 text-sm text-blood" role="alert">{A.deleteError}</p>}
      </section>
    </div>
  );
}

const NICK = /^[\p{L}\p{N}_.-]([\p{L}\p{N} _.-]*[\p{L}\p{N}_.-])?$/u;

/** Nickname and the "show me on the leaderboard" switch. Hidden until the database has the profiles table. */
function ProfileSettings() {
  const { t } = useI18n();
  const A = t.account;
  const [state, setState] = useState<"loading" | "off" | "ready">("loading");
  const [nick, setNick] = useState("");
  const [board, setBoard] = useState(false);
  const [banned, setBanned] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    (async () => {
      const sb = await getSupabase();
      const { data, error } = await sb.from("profiles").select("nickname, public_board, banned").maybeSingle();
      if (!live) return;
      if (error) return setState("off");
      setNick(data?.nickname ?? "");
      setBoard(!!data?.public_board);
      setBanned(!!data?.banned);
      setState("ready");
    })().catch(() => live && setState("off"));
    return () => { live = false; };
  }, []);
  if (state !== "ready") return null;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const name = nick.trim().replace(/\s+/g, " ");
    if (name && (name.length < 3 || name.length > 20 || !NICK.test(name))) return setMsg({ ok: false, text: A.nick.format });
    setBusy(true);
    setMsg(null);
    const sb = await getSupabase();
    const { error } = await sb.from("profiles").upsert({ nickname: name || null, public_board: !!name && board }, { onConflict: "user_id" });
    setBusy(false);
    if (!error) {
      setNick(name);
      if (!name) setBoard(false);
      return setMsg({ ok: true, text: A.nick.saved });
    }
    const m = `${error.code} ${error.message}`;
    setMsg({
      ok: false,
      text: /23505/.test(m) ? A.nick.taken : /not_allowed/.test(m) ? A.nick.notAllowed : /too_soon/.test(m) ? A.nick.tooSoon : /banned/.test(m) ? A.nick.banned : /23514/.test(m) ? A.nick.format : A.nick.error,
    });
  }

  return (
    <section>
      <h2 className="font-display text-2xl uppercase">{A.nick.h}</h2>
      <p className="mt-2 text-sm text-mute">{A.nick.text}</p>
      {banned ? (
        <p className="mt-3 text-sm text-zinc-300">{A.nick.banned}</p>
      ) : (
        <form onSubmit={save} className="mt-3 space-y-3">
          <label className="block text-sm">
            <span className="text-zinc-300">{A.nick.label}</span>
            <input value={nick} onChange={(e) => setNick(e.target.value)} maxLength={20} autoComplete="nickname" className="mt-1 block w-full max-w-xs rounded-lg border border-line bg-panel px-3 py-2 text-white outline-none focus:border-canvas" />
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input type="checkbox" checked={board} disabled={!nick.trim()} onChange={(e) => setBoard(e.target.checked)} className="h-4 w-4 accent-canvas" />
            {A.nick.board}
          </label>
          <button type="submit" disabled={busy} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-zinc-200 hover:border-canvas hover:text-canvas disabled:opacity-60">{A.nick.save}</button>
          {msg && <p className={`text-sm ${msg.ok ? "text-zinc-300" : "text-blood"}`} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
        </form>
      )}
    </section>
  );
}
