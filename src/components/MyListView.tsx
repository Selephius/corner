"use client";
import { useState } from "react";
import Link from "@/components/Link";
import { Avatar } from "@/components/ui";
import { useAccount } from "@/components/Account";
import { surname } from "@/components/Prediction";
import { useI18n } from "@/i18n/client";
import { getSupabase } from "@/lib/supabase";

export interface ListFighter { slug: string; name: string; img: string | null; sub: string }
export interface ListFight { key: string; date: string; a: string; b: string }

/** The signed-in visitor's own list: followed fighters, fight picks, and the way to delete the account. */
export function MyListView({ fighters, fights }: { fighters: ListFighter[]; fights: ListFight[] }) {
  const { t, href, date } = useI18n();
  const A = t.account;
  const acc = useAccount();
  const [err, setErr] = useState(false);

  if (!acc || !acc.ready) return <p className="text-mute">{A.loading}</p>;
  if (!acc.user)
    return (
      <div className="space-y-4">
        <p className="text-zinc-300">{A.signedOut}</p>
        <button type="button" onClick={acc.openSignIn} className="rounded-lg bg-canvas px-5 py-2.5 font-semibold text-ink hover:bg-white">{A.signIn}</button>
      </div>
    );

  const followed = fighters.filter((f) => acc.watch.has(f.slug));
  const picked = fights.filter((f) => acc.picks[f.key]);

  async function remove() {
    if (!window.confirm(A.deleteConfirm)) return;
    setErr(false);
    try {
      const sb = await getSupabase();
      const { error } = await sb.rpc("delete_my_account");
      if (error) throw error;
      await acc!.signOut();
    } catch {
      setErr(true);
    }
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
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {picked.map((f) => (
              <li key={f.key} className="py-2.5">
                <div className="font-semibold">{surname(f.a)} <span className="font-normal text-mute">{t.common.vs}</span> {surname(f.b)}</div>
                <div className="text-xs text-mute">
                  {date(f.date)} · {A.pickedOf.replace("{name}", surname(acc.picks[f.key] === "a" ? f.a : f.b))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl uppercase">{A.dangerH}</h2>
        <p className="mt-2 text-sm text-mute">{A.dangerText}</p>
        <button type="button" onClick={remove} className="mt-3 rounded-lg border border-blood/60 px-4 py-2 text-sm font-semibold text-blood hover:bg-blood/10">{A.deleteButton}</button>
        {err && <p className="mt-2 text-sm text-blood" role="alert">{A.deleteError}</p>}
      </section>
    </div>
  );
}
