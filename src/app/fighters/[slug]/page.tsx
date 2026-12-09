import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { RatingChart } from "@/components/RatingChart";
import { Card, FormDots, flag, fmtDate, methodLabel } from "@/components/ui";
import { divisionName, getFighter, getFighters, getRankings } from "@/lib/data";

export const generateStaticParams = () => getFighters().map((f) => ({ slug: f.slug }));
export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const f = getFighter((await params).slug);
  return f ? { title: `${f.name} — Record, Rating & Fight History`, description: `${f.name} (${f.record[0]}-${f.record[1]}-${f.record[2]}) — ${divisionName(f.division)}.` } : {};
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-panel p-4">
      <div className="text-[11px] uppercase tracking-wider text-mute">{label}</div>
      <div className="mt-1 font-display text-2xl tabular">{value}</div>
    </div>
  );
}

export default async function FighterPage({ params }: { params: Promise<{ slug: string }> }) {
  const f = getFighter((await params).slug);
  if (!f) notFound();
  const divRank = getRankings(f.division).find((r) => r.fighter.slug === f.slug)?.rank;
  const p4pRank = f.sex === "M" ? getRankings("p4p").find((r) => r.fighter.slug === f.slug)?.rank : undefined;
  const [w, l, d, ko] = f.record;

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-6 rounded-2xl border border-line bg-gradient-to-br from-panel to-ink p-6 md:flex-row md:items-end md:p-10">
        <div className="grid h-28 w-28 shrink-0 place-items-center rounded-2xl border border-line bg-panel-2 font-display text-5xl text-mute">
          {f.first[0]}
          {f.last[0]}
        </div>
        <div className="flex-1">
          <div className="text-sm text-mute">
            {flag(f.country)} {divisionName(f.division)} · {f.status}
          </div>
          <h1 className="font-display text-5xl uppercase leading-none md:text-6xl">{f.name}</h1>
          {f.nick && <div className="mt-1 text-lg text-mute">“{f.nick}”</div>}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {f.titles?.map((t) => (
              <span key={t} className="rounded bg-amber-400/15 px-2 py-0.5 text-xs font-bold text-amber-300">{t} champion</span>
            ))}
          </div>
        </div>
        <div className="flex gap-6 md:text-right">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-mute">Rating</div>
            <div className="font-display text-5xl text-blood tabular">{Math.round(f.rating)}</div>
            <div className="text-xs text-mute">±{Math.round(f.rd)} RD</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-mute">Rank</div>
            <div className="font-display text-5xl tabular">{divRank ? `#${divRank}` : "—"}</div>
            {p4pRank && <div className="text-xs text-mute">#{p4pRank} P4P</div>}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4 lg:grid-cols-8">
        <Stat label="Record" value={`${w}-${l}-${d}`} />
        <Stat label="KO wins" value={`${ko} (${f.koPct}%)`} />
        <Stat label="Age" value={f.age ?? "—"} />
        <Stat label="Stance" value={f.stance} />
        <Stat label="Height" value={f.height ? `${f.height} cm` : "—"} />
        <Stat label="Reach" value={f.reach ? `${f.reach} cm` : "—"} />
        <Stat label="Last 5" value={<FormDots form={f.form} />} />
        <Stat label="Last fight" value={<span className="text-base">{f.lastFight ? fmtDate(f.lastFight) : "—"}</span>} />
      </div>

      <Card title="Rating history">
        <div className="p-4">
          <RatingChart series={[{ name: f.name, color: "#e5262d", points: f.history }]} />
        </div>
      </Card>

      <Card title="Fight log">
        {f.bouts.length === 0 ? (
          <p className="px-5 py-6 text-sm text-mute">No bouts in the demo dataset yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-mute">
                <tr>
                  {["Date", "Result", "Opponent", "Method", "Event", "Rating Δ"].map((x) => (
                    <th key={x} className="px-5 py-3 font-semibold">{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {f.bouts.map((b) => {
                  const delta = b.ratingAfter - b.ratingBefore;
                  return (
                    <tr key={b.id} className="border-t border-line">
                      <td className="px-5 py-3 whitespace-nowrap text-mute">{fmtDate(b.date)}</td>
                      <td className="px-5 py-3"><FormDots form={[b.result]} /></td>
                      <td className="px-5 py-3">
                        <Link href={`/fighters/${b.opponent.slug}`} className="font-medium hover:text-blood">
                          {flag(b.opponent.country)} {b.opponent.name}
                        </Link>
                      </td>
                      <td className="px-5 py-3 tabular">{methodLabel(b.method, b.round)}</td>
                      <td className="px-5 py-3 text-mute">
                        {b.event}
                        {b.titleFight && <span className="ml-1.5 text-amber-300">★</span>}
                        <span className="block text-xs">{b.city}</span>
                      </td>
                      <td className={`px-5 py-3 font-semibold tabular ${delta > 0 ? "text-win" : delta < 0 ? "text-loss" : "text-mute"}`}>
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
      </Card>

      <div>
        <Link href={`/compare?a=${f.slug}`} className="inline-block rounded-lg bg-blood px-5 py-2.5 text-sm font-bold uppercase tracking-wider hover:bg-red-500">
          ⚔ Compare {f.last}
        </Link>
      </div>
    </div>
  );
}
