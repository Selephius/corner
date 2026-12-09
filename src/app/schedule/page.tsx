import Link from "next/link";
import { Card, Stars, flag, fmtDate, record } from "@/components/ui";
import { getUpcoming } from "@/lib/data";

export const metadata = { title: "Fight Schedule" };

export default async function SchedulePage({ searchParams }: { searchParams: Promise<{ min?: string }> }) {
  const min = Number((await searchParams).min ?? 1);
  const fights = getUpcoming().filter((u) => u.stars >= min);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl uppercase">Schedule</h1>
          <p className="mt-1 text-sm text-mute">Star rating = combined quality of both fighters. <span className="text-amber-300">Sample fixtures — fictional matchups for the demo.</span></p>
        </div>
        <div className="flex gap-1 text-sm">
          {[1, 2, 3, 4, 5].map((n) => (
            <Link key={n} href={`/schedule?min=${n}`} className={`rounded-md px-3 py-1.5 ${n === min ? "bg-blood font-semibold" : "border border-line text-mute hover:text-white"}`}>
              {n}★+
            </Link>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {fights.map((u) => (
          <Card key={u.id}>
            <div className="flex items-center justify-between border-b border-line px-5 py-3 text-xs text-mute">
              <span>{fmtDate(u.date)} · {u.event} · {flag(u.country)} {u.city}</span>
              <Stars n={u.stars} />
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 p-5">
              {[u.fighterA, null, u.fighterB].map((f, i) =>
                f ? (
                  <Link key={f.slug} href={`/fighters/${f.slug}`} className={`hover:text-blood ${i === 2 ? "text-right" : ""}`}>
                    <div className="text-2xl">{flag(f.country)}</div>
                    <div className="font-display text-2xl uppercase leading-tight">{f.name}</div>
                    <div className="text-xs text-mute">{record(f.record)} · {Math.round(f.rating)}</div>
                  </Link>
                ) : (
                  <span key="vs" className="font-display text-2xl text-blood">VS</span>
                ),
              )}
            </div>
            <div className="px-5 pb-5">
              <div className="flex h-2 overflow-hidden rounded-full bg-panel-2">
                <div className="bg-blood" style={{ width: `${u.pA * 100}%` }} />
                <div className="flex-1 bg-sky-500" />
              </div>
              <div className="mt-1 flex justify-between text-xs text-mute tabular">
                <span>{Math.round(u.pA * 100)}%</span>
                <Link href={`/compare?a=${u.a}&b=${u.b}`} className="hover:text-white">Tale of the tape →</Link>
                <span>{Math.round((1 - u.pA) * 100)}%</span>
              </div>
            </div>
          </Card>
        ))}
        {fights.length === 0 && <p className="text-sm text-mute">No fights at this star level.</p>}
      </div>
    </div>
  );
}
