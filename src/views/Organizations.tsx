import Link from "@/components/Link";
import type { Metadata } from "next";
import { Avatar, Belts, Card, asset, flag } from "@/components/ui";
import { REGIONAL } from "@/data/regional";
import { ORGANIZATIONS, WEIGHT_CLASSES, getOrgChampions, getRegionalHolders, getWomenChampions } from "@/lib/data";
import { alternates, fmt, i18n, type Locale } from "@/i18n";

export const organizationsMeta = (locale: Locale): Metadata => ({ title: i18n(locale).t.orgs.metaTitle, alternates: alternates(locale, "/organizations/") });

export default function Organizations({ locale }: { locale: Locale }) {
  const { t, href, div, plural } = i18n(locale);
  const byOrg = Object.fromEntries(ORGANIZATIONS.map((o) => [o.code, getOrgChampions(o.code)]));
  const divisions = WEIGHT_CLASSES.filter((w) => w.sex === "M").reverse();
  const R = t.orgs.regional;
  const regional = Object.fromEntries(REGIONAL.map((r) => [r.code, getRegionalHolders(r.code)]));
  // heaviest first, men then women; only divisions where at least one of the three titles is held
  const regionalRows = [...WEIGHT_CLASSES.filter((w) => w.sex === "M").reverse(), ...WEIGHT_CLASSES.filter((w) => w.sex === "F").reverse()].filter((w) =>
    REGIONAL.some((r) => regional[r.code].some((h) => h.division === w.slug)),
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-5xl uppercase">{t.orgs.title}</h1>
        <p className="mt-1 text-sm text-mute">{t.orgs.intro}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ORGANIZATIONS.map((o) => {
          const held = byOrg[o.code].filter((x) => x.champion).length;
          const info = t.orgs.info[o.code];
          return (
            <Link key={o.code} href={href(`/organizations/${o.code.toLowerCase()}`)} className="group rounded-xl border border-line bg-panel p-5 hover:border-mute" style={{ borderTopColor: o.color, borderTopWidth: 3 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(o.belt.src)} alt={fmt(t.orgs.beltAlt, { org: o.code })} loading="lazy" className="mb-4 h-36 w-full rounded-lg bg-white object-cover" />
              <div className="font-display text-4xl" style={{ color: o.color }}>{o.code}</div>
              <div className="font-semibold">{o.name}</div>
              <div className="mt-1 text-xs text-mute">
                {fmt(t.orgs.founded, { year: o.founded })}
                {info?.note ? ` (${info.note})` : ""}
              </div>
              <p className="mt-3 text-sm text-zinc-300">{info?.notes}</p>
              <div className="mt-4 text-xs font-semibold text-mute group-hover:text-white">{plural(t.orgs.held, held)}</div>
            </Link>
          );
        })}
      </div>

      <details className="-mt-4 text-[11px] text-mute">
        <summary className="cursor-pointer list-none hover:text-white">{t.orgs.beltPhotos} ⓘ</summary>
        <p className="mt-1">
          {ORGANIZATIONS.map((o, i) => (
            <span key={o.code}>
              {i > 0 && " · "}
              {o.code}{" "}
              <a href={o.belt.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
                {o.belt.author}
              </a>
              , {o.belt.license}
            </span>
          ))}{" "}
          (Wikimedia Commons)
        </p>
      </details>

      <Card title={t.orgs.byDivision}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-mute">
              <tr>
                <th className="px-5 py-3 font-semibold">{t.orgs.division}</th>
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
                    <td className="whitespace-nowrap px-5 py-3 font-medium">{div(w.slug)}</td>
                    {undisputed ? (
                      <td colSpan={4} className="px-5 py-3 text-center">
                        <Link href={href(`/fighters/${champs[0]!.slug}`)} className="font-semibold hover:text-blood">{flag(champs[0]!.country)} {champs[0]!.name}</Link>{" "}
                        <Belts titles={champs[0]!.titles} undisputed={t.common.undisputed} />
                      </td>
                    ) : (
                      champs.map((c, i) => (
                        <td key={i} className="whitespace-nowrap px-5 py-3">
                          {c ? (
                            <Link href={href(`/fighters/${c.slug}`)} className="hover:text-blood">{flag(c.country)} {c.name}</Link>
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
        <p className="border-t border-line px-5 py-2 text-[11px] text-mute">{t.orgs.vacantNote}</p>
      </Card>

      <Card title={t.orgs.women}>
        <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {ORGANIZATIONS.map((o) => {
            const list = getWomenChampions(o.code);
            return (
              <div key={o.code} className="bg-panel p-5">
                <div className="font-display text-2xl" style={{ color: o.color }}>{o.code}</div>
                <ul className="mt-3 space-y-2 text-sm">
                  {list.map((f) => (
                    <li key={f.slug}>
                      <Link href={href(`/fighters/${f.slug}`)} className="flex items-center gap-2 hover:text-blood">
                        <Avatar name={f.name} image={f.image?.src} size={28} /> {flag(f.country)} {f.name}
                      </Link>
                    </li>
                  ))}
                  {list.length === 0 && <li className="text-mute">{t.orgs.noWomen}</li>}
                </ul>
              </div>
            );
          })}
        </div>
        <p className="border-t border-line px-5 py-2 text-[11px] text-mute">{t.orgs.womenNote}</p>
      </Card>
      <section className="space-y-6 border-t border-line pt-8">
        <div>
          <h2 className="font-display text-4xl uppercase">{R.title}</h2>
          <p className="mt-1 max-w-3xl text-sm text-mute">{R.intro}</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {REGIONAL.map((r) => (
            <div key={r.code} className="border-t-2 pt-3" style={{ borderColor: r.color }}>
              <div className="font-display text-2xl uppercase">{R.badge[r.code]}</div>
              <div className="text-xs text-mute">{r.name} · {fmt(t.orgs.founded, { year: r.founded })}</div>
              <p className="mt-2 text-sm text-zinc-300">{R.info[r.code]}</p>
            </div>
          ))}
        </div>
        <Card title={R.byDivision}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-mute">
                <tr>
                  <th className="px-5 py-3 font-semibold">{t.orgs.division}</th>
                  {REGIONAL.map((r) => (
                    <th key={r.code} className="px-5 py-3 font-semibold">
                      <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle" style={{ background: r.color }} aria-hidden />
                      {R.badge[r.code]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {regionalRows.map((w) => (
                  <tr key={w.slug} className="border-t border-line">
                    <td className="whitespace-nowrap px-5 py-3 font-medium">{div(w.slug)}</td>
                    {REGIONAL.map((r) => {
                      const h = regional[r.code].find((x) => x.division === w.slug);
                      return (
                        <td key={r.code} className="whitespace-nowrap px-5 py-3">
                          {!h ? (
                            <span className="text-mute">—</span>
                          ) : h.fighter ? (
                            <Link href={href(`/fighters/${h.fighter.slug}`)} className="hover:text-blood">{flag(h.fighter.country)} {h.fighter.name}</Link>
                          ) : (
                            <span className="text-zinc-300" title={R.noProfile}>{h.name}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-line px-5 py-2 text-[11px] text-mute">{R.note}</p>
        </Card>
      </section>
    </div>
  );
}
