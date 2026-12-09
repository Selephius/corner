import Link from "next/link";
import { Silhouette, asset, flag, methodLabel } from "@/components/ui";
import { divisionName, getLegends } from "@/lib/data";

export const metadata = {
  title: "Legends",
  description: "The all-time greats of boxing: Ali, Robinson, Louis, Mayweather and more. Full records, biggest wins, titles and peak ratings.",
};

export default function LegendsPage() {
  const legends = getLegends();
  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-5xl uppercase md:text-6xl">Legends</h1>
        <p className="mt-2 max-w-3xl text-mute">
          Retired all-time greats. Each career is replayed through the same Glicko-2 engine as today&apos;s fighters; the number
          shown is the fighter&apos;s <span className="text-white">peak rating</span>. Ratings across eras are a curiosity, not a verdict:
          older records are thinner, so opponents are estimated more roughly.
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {legends.map((f, i) => {
          const [w, l, d, ko] = f.record;
          const best = f.bigWins[0];
          const worldTitles = f.titlesWon.length;
          return (
            <Link
              key={f.slug}
              href={`/fighters/${f.slug}`}
              className="group flex overflow-hidden rounded-2xl border border-line bg-panel transition hover:border-gold/60"
            >
              <div className="relative w-32 shrink-0 bg-ink">
                {f.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={asset(f.image.src)} alt={f.name} className="h-full w-full object-cover object-top grayscale transition group-hover:grayscale-0" />
                ) : (
                  <Silhouette name={f.name} initials={f.name.split(" ").map((x) => x[0]).slice(0, 2).join("")} size={128} tall />
                )}
                <span className="absolute left-2 top-2 rounded bg-ink/80 px-1.5 font-display text-lg text-gold tabular">#{i + 1}</span>
              </div>
              <div className="min-w-0 flex-1 p-4">
                <div className="text-xs text-mute">
                  {f.country && flag(f.country)} {divisionName(f.division)} · {f.career.from?.slice(0, 4)}–{f.career.to?.slice(0, 4)}
                </div>
                <div className="truncate font-display text-2xl uppercase leading-tight group-hover:text-gold">{f.name}</div>
                <div className="mt-1 flex items-baseline gap-3 text-sm">
                  <span className="tabular">
                    {w}-{l}-{d}
                  </span>
                  <span className="text-mute">{ko} KO</span>
                  <span className="ml-auto text-right">
                    <span className="font-display text-2xl text-gold tabular">{Math.round(f.peak.rating)}</span>
                    <span className="block text-[10px] uppercase tracking-wider text-mute">peak</span>
                  </span>
                </div>
                {worldTitles > 0 && <div className="mt-1 text-xs text-mute">{worldTitles} major title{worldTitles > 1 ? "s" : ""} won</div>}
                {best && (
                  <div className="mt-2 truncate text-xs">
                    <span className="text-mute">Best win:</span> {best.opponent.name}{" "}
                    <span className="text-mute">
                      ({methodLabel(best.method)}, {best.date.slice(0, 4)})
                    </span>
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
