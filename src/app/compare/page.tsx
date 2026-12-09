import Link from "next/link";
import { Suspense } from "react";
import { FighterPicker } from "@/components/FighterPicker";
import { RatingChart } from "@/components/RatingChart";
import { Card, FormDots, flag, fmtDate, methodLabel, record } from "@/components/ui";
import { compare, divisionName, getFighters, type Fighter } from "@/lib/data";

export const metadata = { title: "Head-to-Head · Tale of the Tape" };

type Row = { label: string; a: React.ReactNode; b: React.ReactNode; better?: "a" | "b" | null };

function edge(x: number | null | undefined, y: number | null | undefined, higher = true): "a" | "b" | null {
  if (x == null || y == null || x === y) return null;
  return (x > y) === higher ? "a" : "b";
}

function tape(a: Fighter, b: Fighter): Row[] {
  return [
    { label: "Rating", a: Math.round(a.rating), b: Math.round(b.rating), better: edge(a.rating, b.rating) },
    { label: "Record", a: record(a.record), b: record(b.record), better: edge(a.record[0] / (a.record[0] + a.record[1] || 1), b.record[0] / (b.record[0] + b.record[1] || 1)) },
    { label: "KO %", a: `${a.koPct}%`, b: `${b.koPct}%`, better: edge(a.koPct, b.koPct) },
    { label: "Age", a: a.age ?? "—", b: b.age ?? "—", better: edge(a.age, b.age, false) },
    { label: "Height", a: a.height ? `${a.height} cm` : "—", b: b.height ? `${b.height} cm` : "—", better: edge(a.height, b.height) },
    { label: "Reach", a: a.reach ? `${a.reach} cm` : "—", b: b.reach ? `${b.reach} cm` : "—", better: edge(a.reach, b.reach) },
    { label: "Stance", a: a.stance, b: b.stance },
    { label: "Division", a: divisionName(a.division), b: divisionName(b.division) },
    { label: "Last 5", a: <FormDots form={a.form} />, b: <FormDots form={b.form} /> },
  ];
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ a?: string; b?: string }> }) {
  const sp = await searchParams;
  const options = getFighters().map((f) => ({ slug: f.slug, name: f.name })).sort((x, y) => x.name.localeCompare(y.name));
  const data = sp.a && sp.b ? compare(sp.a, sp.b) : null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-5xl uppercase">Tale of the Tape</h1>
        <p className="mt-1 text-sm text-mute">Pick two fighters to compare physicals, form, common opponents and model win probability.</p>
      </div>
      <Suspense>
        <FighterPicker options={options} a={sp.a} b={sp.b} />
      </Suspense>

      {!data && (
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="text-mute">Try:</span>
          {[["oleksandr-usyk", "tyson-fury"], ["naoya-inoue", "junto-nakatani"], ["terence-crawford", "saul-alvarez"], ["dmitry-bivol", "artur-beterbiev"]].map(([x, y]) => (
            <Link key={x + y} href={`/compare?a=${x}&b=${y}`} className="rounded-full border border-line px-3 py-1 hover:border-mute">
              {options.find((o) => o.slug === x)?.name.split(" ").at(-1)} vs {options.find((o) => o.slug === y)?.name.split(" ").at(-1)}
            </Link>
          ))}
        </div>
      )}

      {data && data.a.slug !== data.b.slug && (
        <>
          <Card>
            <div className="p-6">
              <div className="mb-2 flex justify-between text-sm font-semibold">
                <span>{flag(data.a.country)} {data.a.name} <span className="text-blood">{Math.round(data.pA * 100)}%</span></span>
                <span><span className="text-sky-400">{Math.round((1 - data.pA) * 100)}%</span> {data.b.name} {flag(data.b.country)}</span>
              </div>
              <div className="flex h-3 overflow-hidden rounded-full bg-panel-2">
                <div className="bg-blood" style={{ width: `${data.pA * 100}%` }} />
                <div className="flex-1 bg-sky-500" />
              </div>
              <p className="mt-2 text-center text-xs text-mute">Model win probability from Glicko-2 ratings and rating deviations. Not betting advice.</p>
            </div>
            <table className="w-full text-center">
              <tbody>
                {tape(data.a, data.b).map((r) => (
                  <tr key={r.label} className="border-t border-line">
                    <td className={`w-2/5 px-4 py-3 tabular ${r.better === "a" ? "font-bold text-white" : "text-mute"}`}>{r.a}</td>
                    <td className="w-1/5 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-mute">{r.label}</td>
                    <td className={`w-2/5 px-4 py-3 tabular ${r.better === "b" ? "font-bold text-white" : "text-mute"}`}>{r.b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <Card title="Career trajectories">
            <div className="p-4">
              <RatingChart
                height={340}
                series={[
                  { name: data.a.name, color: "#e5262d", points: data.a.history },
                  { name: data.b.name, color: "#38bdf8", points: data.b.history },
                ]}
              />
            </div>
          </Card>

          <div className="grid gap-8 md:grid-cols-2">
            <Card title="Head-to-head">
              {data.h2h.length === 0 ? (
                <p className="px-5 py-6 text-sm text-mute">They have never met.</p>
              ) : (
                <ul>
                  {data.h2h.map((b) => (
                    <li key={b.id} className="border-t border-line px-5 py-3 first:border-t-0">
                      <span className="font-semibold">{b.result === "W" ? data.a.last : b.result === "L" ? data.b.last : "Draw"}</span>
                      <span className="text-mute"> · {methodLabel(b.method, b.round)} · {fmtDate(b.date)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card title="Common opponents">
              {data.common.length === 0 ? (
                <p className="px-5 py-6 text-sm text-mute">No common opponents in the dataset.</p>
              ) : (
                <ul>
                  {data.common.map((c) => (
                    <li key={c.opponent.slug + c.a.id + c.b.id} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-line px-5 py-3 first:border-t-0 text-sm">
                      <span className="text-right"><FormDots form={[c.a.result]} /> {methodLabel(c.a.method, c.a.round)}</span>
                      <span className="font-semibold">{c.opponent.name}</span>
                      <span><FormDots form={[c.b.result]} /> {methodLabel(c.b.method, c.b.round)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
