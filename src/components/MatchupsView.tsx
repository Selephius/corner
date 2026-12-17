"use client";
import Link from "@/components/Link";
import { useRouter, useSearchParams } from "next/navigation";
import { ShowMore } from "./ShowMore";
import { Avatar, Card, Stars, flag } from "./ui";
import { useI18n } from "@/i18n/client";

export interface MatchupCard {
  id: string;
  divisions: string[];
  stars: number;
  pA: number;
  tags: string[];
  a: { slug: string; name: string; country: string; record: string; rating: number; image: string | null };
  b: { slug: string; name: string; country: string; record: string; rating: number; image: string | null };
}

// one quiet line instead of a row of coloured pills: titles in gold (gold = titles), the rest in text colour
const TITLE_TAGS = new Set(["Undisputed on the line", "Unification", "Title fight"]);

export function MatchupsView({ fights }: { fights: MatchupCard[] }) {
  const { t, href, div, locale } = useI18n();
  const params = useSearchParams();
  const router = useRouter();
  const min = Number(params.get("min") ?? 1);
  const dv = params.get("div") ?? "";
  // divisions that have at least one fight, lightest first (dictionary keys follow the weight order)
  const order = Object.keys(t.div);
  const rank = (d: string) => order.indexOf(d.replace(/^women-/, "")) + (d.startsWith("women-") ? 100 : 0);
  const divisions = [...new Set(fights.flatMap((u) => u.divisions))].sort((a, b) => rank(a) - rank(b));
  const list = fights.filter((u) => u.stars >= min && (!dv || u.divisions.includes(dv)));
  const url = (m: number, d: string) => href(`/matchups${m > 1 || d ? "?" : ""}${[m > 1 ? `min=${m}` : "", d ? `div=${d}` : ""].filter(Boolean).join("&")}`);
  const pct = (p: number) => new Intl.NumberFormat(locale, { style: "percent" }).format(Math.round(p * 100) / 100);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl uppercase sm:text-5xl">{t.wanted.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-mute">{t.wanted.intro}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label className="sr-only" htmlFor="div-filter">{t.common.division}</label>
          <select
            id="div-filter"
            value={dv}
            onChange={(e) => router.push(url(min, e.target.value))}
            className="rounded-md border border-line bg-panel px-3 py-1.5 text-sm"
          >
            <option value="">{t.common.allDivisions}</option>
            {divisions.map((d) => (
              <option key={d} value={d}>{div(d)}</option>
            ))}
          </select>
          <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <Link key={n} href={url(n, dv)} className={`rounded-md px-3 py-1.5 ${n === min ? "bg-canvas font-semibold text-ink" : "border border-line text-mute hover:text-white"}`}>
              {n}★+
            </Link>
          ))}
          </div>
        </div>
      </div>
      <ShowMore key={`${min}-${dv}`} limit={12} more={t.common.showMore} less={t.common.showLess} className="grid gap-4 md:grid-cols-2">
        {list.map((u) => (
          <Card key={u.id}>
            <div className="flex items-center justify-between border-b border-line px-5 py-3 text-xs text-mute">
              <span>{u.divisions.map(div).join(" / ")}</span>
              <Stars n={u.stars} label={t.common.stars.replace("{n}", String(u.stars))} />
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 p-5">
              {[u.a, null, u.b].map((f, i) =>
                f ? (
                  <Link key={f.slug} href={href(`/fighters/${f.slug}`)} className={`flex flex-col gap-2 hover:text-blood ${i === 2 ? "items-end text-right" : ""}`}>
                    <Avatar name={f.name} image={f.image} size={64} />
                    <div className="font-display text-xl uppercase leading-tight break-words sm:text-2xl">{f.name}</div>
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
              <p className="flex flex-wrap gap-x-3 gap-y-0.5 px-5 pb-3 text-xs font-semibold">
                {u.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className={TITLE_TAGS.has(tag) ? "text-gold" : "text-canvas/70"}>
                    {t.wanted.tags[tag] ?? tag}
                  </span>
                ))}
              </p>
            )}
            <div className="px-5 pb-5">
              <div className="flex h-2 overflow-hidden rounded-full bg-panel-2">
                <div className="bg-blood" style={{ width: `${u.pA * 100}%` }} />
                <div className="flex-1 bg-corner-blue" />
              </div>
              <div className="mt-1 flex justify-between text-xs text-mute tabular">
                <span>{pct(u.pA)}</span>
                <Link href={href(`/compare?a=${u.a.slug}&b=${u.b.slug}`)} className="underline decoration-line underline-offset-4 hover:text-white">{t.predict.preview}</Link>
                <span>{pct(1 - u.pA)}</span>
              </div>
            </div>
          </Card>
        ))}
      </ShowMore>
      {list.length === 0 && <p className="text-sm text-mute">{t.wanted.none}</p>}
    </div>
  );
}
