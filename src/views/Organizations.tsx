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
            <Link key={o.code} href={href(`/organizations/${o.code.toLowerCase()}`)} className="group flex flex-col rounded-xl border border-line bg-panel p-5 hover:border-mute focus-visible:outline-2 focus-visible:outline-offset-2" style={{ borderTopColor: o.color, borderTopWidth: 3, outlineColor: o.color }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(o.belt.src)} alt={fmt(t.orgs.beltAlt, { org: o.code })} loading="lazy" className="mb-4 h-36 w-full rounded-lg bg-white object-contain p-1" />
              <div className="font-display text-4xl" style={{ color: o.color }}>{o.code}</div>
              <div className="font-semibold">{o.name}</div>
              <div className="mt-1 text-xs text-mute">
                {fmt(t.orgs.founded, { year: o.founded })}
                {info?.note ? ` (${info.note})` : ""}
              </div>
              <p className="mb-4 mt-3 text-sm text-zinc-300">{info?.notes}</p>
              {/* the whole card opens the champions list; this bar says so */}
              <div
                className="mt-auto rounded-md px-3 py-2 text-sm font-semibold underline-offset-4 transition-colors group-hover:underline"
                style={{ color: o.color, background: `color-mix(in srgb, ${o.color} 14%, transparent)` }}
              >
                {plural(t.orgs.held, held)}
              </div>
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
      </Card>
      <section className="space-y-6 border-t border-line pt-8">
        <div>
          <h2 className="font-display text-4xl uppercase">{R.title}</h2>
          <p className="mt-1 max-w-3xl text-sm text-mute">{R.intro}</p>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          {REGIONAL.map((r) => (
            <div key={r.code} className="border-t-2 pt-2" style={{ borderColor: r.color }}>
              <div className="font-display text-2xl uppercase leading-none">{R.badge[r.code]}</div>
              <div className="mt-1 text-xs text-mute">{r.name} · {fmt(t.orgs.founded, { year: r.founded })}</div>
            </div>
          ))}
        </div>
        <details className="group max-w-3xl text-sm">
          <summary className="cursor-pointer text-mute underline decoration-line underline-offset-4 hover:text-canvas">{R.about}</summary>
          <ul className="mt-2 space-y-1.5 text-zinc-300">
            {REGIONAL.map((r) => (
              <li key={r.code}>
                <span className="font-semibold" style={{ color: r.color }}>{R.badge[r.code]}.</span> {R.info[r.code]}
              </li>
            ))}
          </ul>
        </details>
        <div className="overflow-x-auto border-t border-line">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-mute">
              <tr>
                <th className="py-3 pr-5 font-semibold">{t.orgs.division}</th>
                {REGIONAL.map((r) => (
                  <th key={r.code} className="px-5 py-3 font-semibold">
                    <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle" style={{ background: r.color }} aria-hidden />
                    {R.badge[r.code]}
                  </th>
                ))}
              </tr>
            </thead>
            {/* men and women as two separate blocks, each under its own heading row */}
            {([["M", R.men], ["F", R.women]] as const).map(([sex, label]) => {
              const rows = regionalRows.filter((w) => w.sex === sex);
              if (!rows.length) return null;
              return (
                <tbody key={sex}>
                  <tr className="border-t-2 border-canvas/40">
                    <th colSpan={REGIONAL.length + 1} className="pb-1 pt-6 text-left font-display text-2xl font-normal uppercase">
                      {label}
                    </th>
                  </tr>
              {rows.map((w) => {
                // one cell per holder: a boxer holding neighbouring titles gets one wide cell
                const hs = REGIONAL.map((r) => regional[r.code].find((x) => x.division === w.slug) ?? null);
                const who = (h: (typeof hs)[number]) => (h ? (h.fighter?.slug ?? h.name) : null);
                const cells: { h: (typeof hs)[number]; span: number; codes: string[] }[] = [];
                hs.forEach((h, i) => {
                  const last = cells[cells.length - 1];
                  if (last && h && who(last.h) === who(h)) (last.span++, last.codes.push(REGIONAL[i].code));
                  else cells.push({ h, span: 1, codes: [REGIONAL[i].code] });
                });
                return (
                  <tr key={w.slug} className="border-t border-line">
                    <td className="whitespace-nowrap py-3 pr-5 font-medium">{div(w.slug.replace(/^women-/, ""))}</td>
                    {cells.map(({ h, span, codes }, i) => (
                      <td key={i} colSpan={span} className={`whitespace-nowrap px-5 py-3 ${span > 1 ? "text-center" : ""}`}>
                        {!h ? (
                          <span className="text-mute">—</span>
                        ) : (
                          <>
                            {h.fighter ? (
                              <Link href={href(`/fighters/${h.fighter.slug}`)} className={`hover:text-blood ${span === 3 ? "font-semibold" : ""}`}>{flag(h.fighter.country)} {h.fighter.name}</Link>
                            ) : (
                              <span className="text-zinc-400" title={R.noProfile}>{h.name}</span>
                            )}
                            {span > 1 && (
                              <span className="ml-2 inline-flex items-center gap-1 align-middle" aria-hidden={span < 3}>
                                {codes.map((c) => (
                                  <span key={c} className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: REGIONAL.find((r) => r.code === c)!.color }} />
                                ))}
                                {span === 3 && <span className="ml-1 text-xs font-semibold text-gold">{R.holdsAll}</span>}
                              </span>
                            )}
                          </>
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
                </tbody>
              );
            })}
          </table>
          <p className="border-t border-line py-2 text-[11px] text-mute">{R.note}</p>
        </div>
      </section>
    </div>
  );
}
