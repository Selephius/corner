import Link from "@/components/Link";
import type { Metadata } from "next";
import { Silhouette, asset, flag, methodLabel, thumb } from "@/components/ui";
import { ShowMore } from "@/components/ShowMore";
import { getLegends } from "@/lib/data";
import { alternates, i18n, rich, type Locale } from "@/i18n";

export function legendsMeta(locale: Locale): Metadata {
  const { t } = i18n(locale);
  return { title: t.legends.title, description: t.legends.metaDesc, alternates: alternates(locale, "/legends/") };
}

export default function Legends({ locale }: { locale: Locale }) {
  const { t, href, div, plural } = i18n(locale);
  const legends = getLegends();
  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-5xl uppercase md:text-6xl">{t.legends.title}</h1>
        <p className="mt-2 max-w-3xl text-mute">{rich(t.legends.intro)}</p>
      </header>

      <ShowMore limit={12} more={t.common.showMore} less={t.common.showLess} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {legends.map((f, i) => {
          const [w, l, d, ko] = f.record;
          const best = f.bigWins[0];
          const worldTitles = f.titlesWon.length;
          return (
            <Link
              key={f.slug}
              href={href(`/fighters/${f.slug}`)}
              className="group flex overflow-hidden rounded-2xl border border-line bg-panel transition hover:border-gold/60"
            >
              <div className="relative w-32 shrink-0 bg-ink">
                {f.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={asset(thumb(f.image.src, "p"))} alt={f.name} loading="lazy" className="h-full w-full object-cover object-top grayscale transition group-hover:grayscale-0" />
                ) : (
                  <Silhouette name={f.name} initials={f.name.split(" ").map((x) => x[0]).slice(0, 2).join("")} size={128} tall />
                )}
                <span className="absolute left-2 top-2 rounded bg-ink/80 px-1.5 font-display text-lg text-gold tabular">#{i + 1}</span>
              </div>
              <div className="min-w-0 flex-1 p-4">
                <div className="truncate text-xs text-mute">
                  {f.country && flag(f.country)} {div(f.division)} · {f.career.from?.slice(0, 4)}–{f.career.to?.slice(0, 4)}
                </div>
                <div className="truncate font-display text-2xl uppercase leading-tight group-hover:text-gold">{f.name}</div>
                <div className="mt-1 flex items-baseline gap-3 text-sm">
                  <span className="tabular">
                    {w}-{l}-{d}
                  </span>
                  <span className="text-mute">{ko} KO</span>
                  <span className="ml-auto text-right">
                    <span className="font-display text-2xl text-gold tabular">{Math.round(f.peak.rating)}</span>
                    <span className="block text-[10px] uppercase tracking-wider text-mute">{t.common.peak}</span>
                  </span>
                </div>
                {worldTitles > 0 && <div className="mt-1 text-xs text-mute">{plural(t.legends.titles, worldTitles)}</div>}
                {best && (
                  <div className="mt-2 truncate text-xs">
                    <span className="text-mute">{t.legends.bestWin}</span> {best.opponent.name}{" "}
                    <span className="text-mute">
                      ({methodLabel(best.method)}, {best.date.slice(0, 4)})
                    </span>
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </ShowMore>
    </div>
  );
}
