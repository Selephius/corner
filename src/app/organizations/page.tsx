import Link from "next/link";
import { Belts, Card, flag } from "@/components/ui";
import { ORGANIZATIONS, WEIGHT_CLASSES, getOrgChampions, getWomenChampions } from "@/lib/data";
import { Avatar } from "@/components/ui";

export const metadata = { title: "Sanctioning Bodies & World Champions" };

export default function OrganizationsPage() {
  const byOrg = Object.fromEntries(ORGANIZATIONS.map((o) => [o.code, getOrgChampions(o.code)]));
  const divisions = WEIGHT_CLASSES.filter((w) => w.sex === "M").reverse();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-5xl uppercase">The Four Belts</h1>
        <p className="mt-1 text-sm text-mute">CORNER. recognises the four major sanctioning bodies. Hold all four and you are undisputed.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ORGANIZATIONS.map((o) => {
          const held = byOrg[o.code].filter((x) => x.champion).length;
          return (
            <Link key={o.code} href={`/organizations/${o.code.toLowerCase()}`} className="group rounded-xl border border-line bg-panel p-5 hover:border-mute" style={{ borderTopColor: o.color, borderTopWidth: 3 }}>
              <div className="font-display text-4xl" style={{ color: o.color }}>{o.code}</div>
              <div className="font-semibold">{o.name}</div>
              <div className="mt-1 text-xs text-mute">
                Founded {o.founded}{o.foundedNote ? ` (${o.foundedNote})` : ""}
              </div>
              <p className="mt-3 text-sm text-zinc-300">{o.notes}</p>
              <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-mute group-hover:text-white">{held} champions in dataset →</div>
            </Link>
          );
        })}
      </div>

      <Card title="Champions by division">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-mute">
              <tr>
                <th className="px-5 py-3 font-semibold">Division</th>
                {ORGANIZATIONS.map((o) => (
                  <th key={o.code} className="px-5 py-3 font-semibold" style={{ color: o.color }}>{o.code}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {divisions.map((w) => {
                const champs = ORGANIZATIONS.map((o) => byOrg[o.code].find((x) => x.division.slug === w.slug)?.champion ?? null);
                const undisputed = champs[0] && champs.every((c) => c?.slug === champs[0]!.slug);
                return (
                  <tr key={w.slug} className="border-t border-line">
                    <td className="whitespace-nowrap px-5 py-3 font-medium">{w.name}</td>
                    {undisputed ? (
                      <td colSpan={4} className="px-5 py-3 text-center">
                        <Link href={`/fighters/${champs[0]!.slug}`} className="font-semibold hover:text-blood">{flag(champs[0]!.country)} {champs[0]!.name}</Link>{" "}
                        <Belts titles={champs[0]!.titles} />
                      </td>
                    ) : (
                      champs.map((c, i) => (
                        <td key={i} className="whitespace-nowrap px-5 py-3">
                          {c ? (
                            <Link href={`/fighters/${c.slug}`} className="hover:text-blood">{flag(c.country)} {c.name}</Link>
                          ) : (
                            <span className="text-mute">—</span>
                          )}
                        </td>
                      ))
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-5 py-2 text-[11px] text-mute">“—” = vacant. Champions from Wikipedia’s list of current world boxing champions.</p>
      </Card>

      <Card title="Women’s champions">
        <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {ORGANIZATIONS.map((o) => {
            const list = getWomenChampions(o.code);
            return (
              <div key={o.code} className="bg-panel p-5">
                <div className="font-display text-2xl" style={{ color: o.color }}>{o.code}</div>
                <ul className="mt-3 space-y-2 text-sm">
                  {list.map((f) => (
                    <li key={f.slug}>
                      <Link href={`/fighters/${f.slug}`} className="flex items-center gap-2 hover:text-blood">
                        <Avatar name={f.name} image={f.image?.src} size={28} /> {flag(f.country)} {f.name}
                      </Link>
                    </li>
                  ))}
                  {list.length === 0 && <li className="text-mute">No tracked champions yet.</li>}
                </ul>
              </div>
            );
          })}
        </div>
        <p className="border-t border-line px-5 py-2 text-[11px] text-mute">Only women already on the CORNER. roster are listed; full women’s divisions are coming.</p>
      </Card>
    </div>
  );
}
