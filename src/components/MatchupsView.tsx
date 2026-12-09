"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Avatar, Card, Stars, flag } from "./ui";

export interface MatchupCard {
  id: string;
  division: string;
  stars: number;
  pA: number;
  tags: string[];
  a: { slug: string; name: string; country: string; record: string; rating: number; image: string | null };
  b: { slug: string; name: string; country: string; record: string; rating: number; image: string | null };
}

const TAG_STYLE: Record<string, string> = {
  "Undisputed on the line": "bg-amber-400/20 text-amber-300",
  Unification: "bg-amber-400/15 text-amber-300",
  "Title fight": "bg-amber-400/10 text-amber-200/80",
  "Undefeated clash": "bg-emerald-500/15 text-emerald-300",
  Superfight: "bg-fuchsia-500/15 text-fuchsia-300",
  "P4P clash": "bg-blood/20 text-red-300",
  "Fan favourite": "bg-sky-500/15 text-sky-300",
};

export function MatchupsView({ fights }: { fights: MatchupCard[] }) {
  const min = Number(useSearchParams().get("min") ?? 1);
  const list = fights.filter((u) => u.stars >= min);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl uppercase">Most Wanted Fights</h1>
          <p className="mt-1 max-w-2xl text-sm text-mute">
            Fights that haven’t happened yet — and that fans want to see. Ranked by both fighters’ popularity, their ratings, how close
            the fight would be, and what’s at stake. Hypothetical matchups, not announced fights.
          </p>
        </div>
        <div className="flex gap-1 text-sm">
          {[1, 2, 3, 4, 5].map((n) => (
            <Link key={n} href={`/matchups?min=${n}`} className={`rounded-md px-3 py-1.5 ${n === min ? "bg-blood font-semibold" : "border border-line text-mute hover:text-white"}`}>
              {n}★+
            </Link>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((u) => (
          <Card key={u.id}>
            <div className="flex items-center justify-between border-b border-line px-5 py-3 text-xs uppercase tracking-wider text-mute">
              <span>{u.division}</span>
              <Stars n={u.stars} />
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 p-5">
              {[u.a, null, u.b].map((f, i) =>
                f ? (
                  <Link key={f.slug} href={`/fighters/${f.slug}`} className={`flex flex-col gap-2 hover:text-blood ${i === 2 ? "items-end text-right" : ""}`}>
                    <Avatar name={f.name} image={f.image} size={64} />
                    <div className="font-display text-2xl uppercase leading-tight">{f.name}</div>
                    <div className="text-xs text-mute">
                      {flag(f.country)} {f.record} · {Math.round(f.rating)}
                    </div>
                  </Link>
                ) : (
                  <span key="vs" className="font-display text-2xl text-blood">VS</span>
                ),
              )}
            </div>
            {u.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 px-5 pb-3">
                {u.tags.map((t) => (
                  <span key={t} className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${TAG_STYLE[t] ?? "bg-panel-2 text-mute"}`}>
                    {t}
                  </span>
                ))}
              </div>
            )}
            <div className="px-5 pb-5">
              <div className="flex h-2 overflow-hidden rounded-full bg-panel-2">
                <div className="bg-blood" style={{ width: `${u.pA * 100}%` }} />
                <div className="flex-1 bg-sky-500" />
              </div>
              <div className="mt-1 flex justify-between text-xs text-mute tabular">
                <span>{Math.round(u.pA * 100)}%</span>
                <Link href={`/compare?a=${u.a.slug}&b=${u.b.slug}`} className="hover:text-white">Tale of the tape →</Link>
                <span>{Math.round((1 - u.pA) * 100)}%</span>
              </div>
            </div>
          </Card>
        ))}
        {list.length === 0 && <p className="text-sm text-mute">No matchups at this star level.</p>}
      </div>
    </div>
  );
}
