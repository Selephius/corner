import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { RatingChart } from "@/components/RatingChart";
import { Belts, Card, FormDots, Silhouette, asset, flag, fmtDate, methodLabel } from "@/components/ui";
import { SITE_URL } from "@/lib/site";
import { divisionName, getFighter, getFighters, getRankings, type BoutView } from "@/lib/data";

export const generateStaticParams = () => getFighters().map((f) => ({ slug: f.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const f = getFighter((await params).slug);
  if (!f) return {};
  const [w, l, d] = f.record;
  return {
    title: `${f.name} — Record, Rating & Fight History`,
    description: `${f.name} (${w}-${l}-${d}), ${divisionName(f.division)}. ${f.story[0]?.slice(0, 140) ?? ""}`,
  };
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-panel p-4">
      <div className="text-[11px] uppercase tracking-wider text-mute">{label}</div>
      <div className="mt-1 font-display text-2xl tabular">{value}</div>
    </div>
  );
}

function Opp({ b }: { b: BoutView }) {
  const o = b.opponent;
  if (o.slug)
    return (
      <Link href={`/fighters/${o.slug}`} className="font-semibold hover:text-blood">
        {o.name}
      </Link>
    );
  return o.wikiUrl ? (
    <a href={o.wikiUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white" title="Wikipedia">
      {o.name} <span className="text-[10px] text-mute">↗</span>
    </a>
  ) : (
    <span>{o.name}</span>
  );
}

export default async function FighterPage({ params }: { params: Promise<{ slug: string }> }) {
  const f = getFighter((await params).slug);
  if (!f) notFound();
  const divRank = f.status === "Active" ? getRankings(f.division).find((r) => r.fighter.slug === f.slug)?.rank : undefined;
  const p4pRank = f.sex === "M" && f.status === "Active" ? getRankings("p4p").find((r) => r.fighter.slug === f.slug)?.rank : undefined;
  const [w, l, d, ko] = f.record;
  const worldTitleFights = f.bouts.filter((b) => b.titleFight);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: f.name,
    ...(f.nick ? { alternateName: f.nick } : {}),
    ...(f.dob ? { birthDate: f.dob } : {}),
    ...(f.country ? { nationality: { "@type": "Country", name: f.country } } : {}),
    ...(f.height ? { height: { "@type": "QuantitativeValue", value: f.height, unitCode: "CMT" } } : {}),
    jobTitle: "Professional boxer",
    description: `${f.name}: professional boxing record ${w}-${l}-${d} (${ko} KO), ${divisionName(f.division)}.`,
    url: `${SITE_URL}/fighters/${f.slug}/`,
    ...(f.wikiUrl ? { sameAs: [f.wikiUrl] } : {}),
    ...(f.image ? { image: SITE_URL + f.image.src } : {}),
  };

  return (
    <div className="space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-panel to-ink">
        <div className="flex flex-col gap-6 p-6 md:flex-row md:items-end md:p-10">
          {f.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={asset(f.image.src)} alt={f.name} className="h-56 w-44 shrink-0 rounded-xl border border-line object-cover object-top md:h-64 md:w-52" />
          ) : (
            <Silhouette name={f.name} initials={f.name.split(" ").map((x) => x[0]).slice(0, 2).join("")} size={176} tall className="rounded-xl" />
          )}
          <div className="flex-1">
            <div className="text-sm text-mute">
              {f.country && flag(f.country)} {divisionName(f.division)} · {f.status}
              {f.legend && (
                <Link href="/legends" className="ml-2 rounded border border-gold/60 bg-gold/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
                  Legend
                </Link>
              )}
            </div>
            <h1 className="font-display text-5xl uppercase leading-none md:text-6xl">{f.name}</h1>
            {f.nick && <div className="mt-1 text-lg text-mute">“{f.nick}”</div>}
            {f.description && <div className="mt-1 text-sm text-mute">{f.description}</div>}
            <div className="mt-3">
              <Belts titles={f.titles} size="md" long />
            </div>
          </div>
          <div className="flex gap-6 md:text-right">
            {f.legend ? (
              <div>
                <div className="text-[11px] uppercase tracking-wider text-mute">Peak rating</div>
                <div className="font-display text-5xl text-gold tabular">{Math.round(f.peak.rating)}</div>
                <div className="text-xs text-mute">{fmtDate(f.peak.date)}</div>
              </div>
            ) : null}
            <div className={f.legend ? "hidden" : undefined}>
              <div className="text-[11px] uppercase tracking-wider text-mute">Rating</div>
              <div className="font-display text-5xl text-blood tabular">{Math.round(f.rating)}</div>
              <div className="text-xs text-mute">±{Math.round(f.rd)} RD</div>
            </div>
            <div className={f.legend ? "hidden" : undefined}>
              <div className="text-[11px] uppercase tracking-wider text-mute">Rank</div>
              <div className="font-display text-5xl tabular">{divRank ? `#${divRank}` : "—"}</div>
              {p4pRank && <div className="text-xs text-mute">#{p4pRank} P4P</div>}
            </div>
          </div>
        </div>
        {f.image && (
          <p className="border-t border-line px-6 py-2 text-[11px] text-mute md:px-10">
            Photo:{" "}
            <a href={f.image.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
              {f.image.author}
            </a>
            ,{" "}
            {f.image.licenseUrl ? (
              <a href={f.image.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
                {f.image.license}
              </a>
            ) : (
              f.image.license
            )}
            , via Wikimedia Commons
          </p>
        )}
      </section>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4 lg:grid-cols-8">
        <Stat label="Record" value={`${w}-${l}-${d}${f.nc ? ` (${f.nc} NC)` : ""}`} />
        <Stat label="KO wins" value={`${ko} (${f.koPct}%)`} />
        {f.legend ? (
          <Stat label="Career" value={<span className="text-base">{f.career.from?.slice(0, 4)}–{f.career.to?.slice(0, 4)}</span>} />
        ) : (
          <Stat label="Age" value={f.age ?? "—"} />
        )}
        <Stat label="Stance" value={f.stance ?? "—"} />
        <Stat label="Height" value={f.height ? `${f.height} cm` : "—"} />
        <Stat label="Reach" value={f.reach ? `${f.reach} cm` : "—"} />
        <Stat label="World title fights" value={worldTitleFights.length} />
        <Stat label="Last fight" value={<span className="text-base">{f.lastFight ? fmtDate(f.lastFight) : "—"}</span>} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <Card title="Rating history">
          <div className="p-4">
            <RatingChart series={[{ name: f.name, color: "#e5262d", points: f.history }]} />
          </div>
        </Card>
        <Card title="Last 5">
          <div className="p-5">
            <FormDots form={f.form} />
            <ul className="mt-4 space-y-2 text-sm">
              {f.bouts.slice(0, 5).map((b) => (
                <li key={b.id} className="flex justify-between gap-3">
                  <span className="truncate">
                    <FormDots form={[b.result]} /> <Opp b={b} />
                  </span>
                  <span className="shrink-0 text-mute">{fmtDate(b.date)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      {(f.bigWins.length > 0 || f.titlesWon.length > 0) && (
        <div className="grid gap-8 lg:grid-cols-2">
          {f.bigWins.length > 0 && (
            <Card title="Biggest wins">
              <ol className="divide-y divide-line">
                {f.bigWins.map((b, i) => (
                  <li key={b.id} className="flex items-center gap-4 px-5 py-3">
                    <span className="font-display text-2xl text-mute tabular">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">
                        <Opp b={b} /> {b.titleFight && <span className="text-gold" title="World title fight">★</span>}
                      </div>
                      <div className="truncate text-xs text-mute">
                        {methodLabel(b.method)}
                        {b.round ? ` R${b.round}` : ""} · {fmtDate(b.date)}
                        {b.notes ? ` · ${b.notes}` : ""}
                      </div>
                    </div>
                    <span className="shrink-0 text-right text-xs text-mute">
                      opp. rating
                      <br />
                      <span className="font-display text-lg text-white tabular">{Math.round(b.opponent.rating)}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
          )}
          {f.titlesWon.length > 0 && (
            <Card title={`Titles won · ${f.titlesWon.length}`}>
              <ul className="divide-y divide-line">
                {f.titlesWon.map((t) => (
                  <li key={t.date + t.title} className="flex items-start gap-4 px-5 py-3">
                    <span className="mt-0.5 shrink-0 font-display text-lg text-gold tabular">{t.date.slice(0, 4)}</span>
                    <div className="min-w-0">
                      <div className="font-semibold">{t.title}</div>
                      <div className="text-xs text-mute">vs {t.opponent}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      {f.story.length > 0 && (
        <Card title="Story">
          <div className="space-y-4 p-6 leading-relaxed text-zinc-300 md:columns-2 md:gap-10 md:space-y-0 [&>p]:mb-4 [&>p]:break-inside-avoid">
            {f.story.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <p className="px-6 pb-3 text-right text-[11px] text-mute">
            <a
              href={f.wikiUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
              title="Wikipedia, CC BY-SA 4.0"
            >
              Source ↗
            </a>
          </p>
        </Card>
      )}

      <Card title={`Professional record · ${f.bouts.length} fights`}>
        {f.bouts.length === 0 ? (
          <p className="px-5 py-6 text-sm text-mute">No bouts imported yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-mute">
                <tr>
                  {["No.", "Result", "Opponent", "Method", "Date", "Location", "Notes", "Rating Δ"].map((x) => (
                    <th key={x} className="whitespace-nowrap px-4 py-3 font-semibold">{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {f.bouts.map((b, i) => {
                  const delta = b.ratingAfter - b.ratingBefore;
                  return (
                    <tr key={b.id + i} className={`border-t border-line ${b.titleFight ? "bg-amber-400/[0.04]" : ""}`}>
                      <td className="px-4 py-2.5 text-mute tabular">{b.no ?? f.bouts.length - i}</td>
                      <td className="px-4 py-2.5"><FormDots form={[b.result]} /></td>
                      <td className="whitespace-nowrap px-4 py-2.5"><Opp b={b} /></td>
                      <td className="whitespace-nowrap px-4 py-2.5 tabular">
                        {methodLabel(b.method, b.round)}
                        {b.rounds && <span className="text-mute"> ({b.rounds})</span>}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-mute">{fmtDate(b.date)}</td>
                      <td className="min-w-48 px-4 py-2.5 text-mute">
                        {b.country && <span className="mr-1">{flag(b.country)}</span>}
                        {b.location}
                      </td>
                      <td className="min-w-56 px-4 py-2.5 text-xs text-mute">
                        {b.titleFight && <span className="mr-1 text-amber-300">★</span>}
                        {b.notes}
                      </td>
                      <td className={`px-4 py-2.5 font-semibold tabular ${delta > 0.5 ? "text-win" : delta < -0.5 ? "text-loss" : "text-mute"}`}>
                        {delta > 0 ? "+" : ""}
                        {Math.round(delta)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="border-t border-line px-5 py-2 text-[11px] text-mute">
          ★ world title fight (WBA/WBC/IBF/WBO). Record imported from{" "}
          {f.wikiUrl ? (
            <a href={f.wikiUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">Wikipedia</a>
          ) : (
            "Wikipedia"
          )}{" "}
          (CC BY-SA 4.0).
        </p>
      </Card>

      <div>
        <Link href={`/compare?a=${f.slug}`} className="inline-block rounded-lg bg-blood px-5 py-2.5 text-sm font-bold uppercase tracking-wider hover:bg-red-500">
          ⚔ Compare {f.name.split(" ").at(-1)}
        </Link>
      </div>
    </div>
  );
}
