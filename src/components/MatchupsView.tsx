"use client";
import Link from "@/components/Link";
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
  const pct = (p: number) => new Intl.NumberFormat(locale, { style: "percent" }).format(Math.round(p * 100) / 100);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl uppercase sm:text-5xl">{t.wanted.title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-mute">{t.wanted.intro}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {fights.map((u) => (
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
      </div>
      {fights.length === 0 && <p className="text-sm text-mute">{t.wanted.none}</p>}
    </div>
  );
}
