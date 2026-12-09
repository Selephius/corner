import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { RankingsTable } from "@/components/RankingsTable";
import { Card } from "@/components/ui";
import { WEIGHT_CLASSES, divisionName, getRankings, rankingKeys } from "@/lib/data";
import { toRows } from "@/lib/rows";

const KEYS = rankingKeys();

export const generateStaticParams = () => KEYS.map((division) => ({ division }));

export async function generateMetadata({ params }: { params: Promise<{ division: string }> }): Promise<Metadata> {
  const { division } = await params;
  return { title: `${divisionName(division)} Rankings` };
}

export default async function RankingsPage({ params }: { params: Promise<{ division: string }> }) {
  const { division } = await params;
  if (!KEYS.includes(division)) notFound();
  const rows = toRows(getRankings(division, division === "p4p" || division === "women" ? 30 : 20));
  const w = WEIGHT_CLASSES.find((x) => x.slug === division);

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-mute">Divisions</h2>
        <ul className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
          {KEYS.map((k) => (
            <li key={k}>
              <Link
                href={`/rankings/${k}`}
                className={`block whitespace-nowrap rounded-md px-3 py-1.5 text-sm ${k === division ? "bg-blood font-semibold text-white" : "text-mute hover:bg-panel hover:text-white"}`}
              >
                {divisionName(k)}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
      <div>
        <h1 className="font-display text-5xl uppercase">{divisionName(division)}</h1>
        <p className="mt-1 text-sm text-mute">
          {w?.limitLb ? `Limit ${w.limitLb} lb (${Math.round(w.limitLb * 0.4536 * 10) / 10} kg) · ` : ""}
          Top {rows.length} · algorithmic rating · movement vs. 6 months ago · inactive (18+ months) fighters hidden
        </p>
        <Card className="mt-6">
          <RankingsTable rows={rows} showDivision={division === "p4p" || division === "women"} />
        </Card>
      </div>
    </div>
  );
}
