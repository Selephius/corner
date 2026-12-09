import Link from "next/link";
import { Card, FormDots, Movement, Stars, flag, fmtDate, record } from "@/components/ui";
import { divisionName, getBiggestMovers, getChampions, getRankings, getUpcoming } from "@/lib/data";

export default function Home() {
  const p4p = getRankings("p4p", 10);
  const upcoming = getUpcoming().slice(0, 4);
  const movers = getBiggestMovers(6);
  const champs = getChampions();

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-panel to-ink px-6 py-12 md:px-12">
        <div className="absolute -right-10 -top-10 h-72 w-72 rounded-full bg-blood/20 blur-3xl" />
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blood">World boxing ratings</p>
        <h1 className="mt-3 max-w-3xl font-display text-5xl uppercase leading-[0.95] md:text-7xl">
          Every fighter. <span className="rgb-split">One number.</span>
        </h1>
        <p className="mt-4 max-w-xl text-mute">
          Rankings built on a Glicko-2 rating model tuned for boxing — knockouts count more than split decisions,
          inactivity raises uncertainty, and moving up in weight costs you.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/rankings/p4p" className="rounded-lg bg-blood px-5 py-2.5 text-sm font-bold uppercase tracking-wider hover:bg-red-500">
            Pound-for-pound
          </Link>
          <Link href="/compare" className="rounded-lg border border-line px-5 py-2.5 text-sm font-bold uppercase tracking-wider hover:border-mute">
            Head-to-head
          </Link>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card title="Pound-for-Pound" href="/rankings/p4p" className="lg:col-span-2">
          <ol>
            {p4p.map(({ rank, movement, fighter: f }) => (
              <li key={f.slug} className="flex items-center gap-4 border-t border-line px-5 py-3 first:border-t-0 hover:bg-panel-2">
                <span className="w-7 font-display text-2xl tabular">{rank}</span>
                <span className="w-10"><Movement m={movement} /></span>
                <span className="text-xl">{flag(f.country)}</span>
                <Link href={`/fighters/${f.slug}`} className="flex-1 hover:text-blood">
                  <span className="font-semibold">{f.name}</span>
                  <span className="block text-xs text-mute">{divisionName(f.division)} · {record(f.record)}</span>
                </Link>
                <span className="hidden sm:block"><FormDots form={f.form} /></span>
                <span className="w-14 text-right font-display text-xl tabular">{Math.round(f.rating)}</span>
              </li>
            ))}
          </ol>
        </Card>

        <div className="space-y-8">
          <Card title="Biggest movers">
            <ul>
              {movers.map(({ fighter: f, change }) => (
                <li key={f.slug} className="flex items-center justify-between border-t border-line px-5 py-2.5 first:border-t-0">
                  <Link href={`/fighters/${f.slug}`} className="hover:text-blood">
                    {flag(f.country)} <span className="font-medium">{f.name}</span>
                  </Link>
                  <span className={`font-semibold tabular ${change > 0 ? "text-win" : "text-loss"}`}>
                    {change > 0 ? "▲ +" : "▼ "}
                    {Math.round(change)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="border-t border-line px-5 py-2 text-[11px] text-mute">Rating change over the last 12 months.</p>
          </Card>

          <Card title="Upcoming" href="/schedule">
            <ul>
              {upcoming.map((u) => (
                <li key={u.id} className="border-t border-line px-5 py-3 first:border-t-0">
                  <div className="flex items-center justify-between text-xs text-mute">
                    <span>{fmtDate(u.date)} · {u.city}</span>
                    <Stars n={u.stars} />
                  </div>
                  <div className="mt-1 font-semibold">
                    {u.fighterA.last} <span className="text-mute">vs</span> {u.fighterB.last}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <Card title="Current champions">
        <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {champs.map((f) => (
            <Link key={f.slug} href={`/fighters/${f.slug}`} className="bg-panel p-4 hover:bg-panel-2">
              <div className="text-xs uppercase tracking-wider text-mute">{divisionName(f.division)}</div>
              <div className="mt-1 font-semibold">{flag(f.country)} {f.name}</div>
              <div className="mt-2 flex flex-wrap gap-1">
                {f.titles!.map((t) => (
                  <span key={t} className="rounded bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">{t}</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
