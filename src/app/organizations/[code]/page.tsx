import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Card, flag, record } from "@/components/ui";
import { ORGANIZATIONS, getOrgChampions, getOrganization } from "@/lib/data";

export const generateStaticParams = () => ORGANIZATIONS.map((o) => ({ code: o.code.toLowerCase() }));

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const o = getOrganization((await params).code);
  return o ? { title: `${o.code} World Champions`, description: `${o.name} — current world champions in every division.` } : {};
}

export default async function OrgPage({ params }: { params: Promise<{ code: string }> }) {
  const o = getOrganization((await params).code);
  if (!o) notFound();
  const rows = getOrgChampions(o.code);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-line bg-panel p-8" style={{ borderTopColor: o.color, borderTopWidth: 4 }}>
        <div className="font-display text-7xl leading-none" style={{ color: o.color }}>{o.code}</div>
        <h1 className="mt-2 text-2xl font-semibold">{o.name}</h1>
        <div className="mt-1 text-sm text-mute">Founded {o.founded}{o.foundedNote ? ` (${o.foundedNote})` : ""}</div>
        <p className="mt-4 max-w-2xl text-zinc-300">{o.notes}</p>
        <div className="mt-6 flex gap-2">
          {ORGANIZATIONS.filter((x) => x.code !== o.code).map((x) => (
            <Link key={x.code} href={`/organizations/${x.code.toLowerCase()}`} className="rounded-md border border-line px-3 py-1 text-sm font-semibold hover:border-mute" style={{ color: x.color }}>
              {x.code}
            </Link>
          ))}
        </div>
      </section>

      <Card title={`${o.code} world champions`}>
        <ul>
          {rows.map(({ division, champion: c }) => (
            <li key={division.slug} className="flex items-center justify-between gap-4 border-t border-line px-5 py-3 first:border-t-0">
              <span className="w-48 shrink-0 text-sm text-mute">{division.name}</span>
              {c ? (
                <Link href={`/fighters/${c.slug}`} className="flex-1 hover:text-blood">
                  <span className="font-semibold">{flag(c.country)} {c.name}</span>
                  <span className="ml-2 text-xs text-mute">{record(c.record)}</span>
                  {c.titles?.length === 4 && <span className="ml-2 text-xs font-bold uppercase text-amber-300">Undisputed</span>}
                </Link>
              ) : (
                <span className="flex-1 text-sm text-mute">Vacant / not in dataset</span>
              )}
              {c && <span className="font-display text-xl tabular">{Math.round(c.rating)}</span>}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
