import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { RankingsTable } from "@/components/RankingsTable";
import { DivisionSelect } from "@/components/DivisionSelect";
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
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
      <DivisionSelect current={division} options={KEYS.map((k) => ({ key: k, name: divisionName(k) }))} />
      <aside className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-mute">Divisions</h2>
        <ul className="flex flex-col gap-1">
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
      <div className="min-w-0">
        <h1 className="font-display text-4xl uppercase sm:text-5xl">{divisionName(division)}</h1>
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
