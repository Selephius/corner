import Link from "@/components/Link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Card, asset, flag, record } from "@/components/ui";
import { ORGANIZATIONS, getOrgChampions, getOrganization } from "@/lib/data";
import { alternates, fmt, i18n, type Locale } from "@/i18n";

export const organizationParams = () =>
  ORGANIZATIONS.map((o) => ({ code: o.code.toLowerCase() }));

export function organizationMeta(locale: Locale, code: string): Metadata {
  const o = getOrganization(code);
  const { t } = i18n(locale);
  return o
    ? {
        title: fmt(t.orgs.orgMetaTitle, { org: o.code }),
        description: fmt(t.orgs.orgMetaDesc, { name: o.name }),
        alternates: alternates(locale, `/organizations/${code}/`),
      }
    : {};
}

export default function Organization({
  locale,
  code,
}: {
  locale: Locale;
  code: string;
}) {
  const o = getOrganization(code);
  if (!o) notFound();
  const { t, href, div } = i18n(locale);
  const info = t.orgs.info[o.code];
  const rows = getOrgChampions(o.code);

  return (
    <div className="space-y-8">
      <section
        className="flex flex-col gap-8 rounded-2xl border border-line bg-panel p-6 sm:p-8 lg:flex-row lg:items-center"
        style={{ borderTopColor: o.color, borderTopWidth: 4 }}
      >
        <div className="min-w-0 flex-1">
          <div
            className="font-display text-7xl leading-none"
            style={{ color: o.color }}
          >
            {o.code}
          </div>
          <h1 className="mt-2 text-2xl font-semibold">{o.name}</h1>
          <div className="mt-1 text-sm text-mute">
            {fmt(t.orgs.founded, { year: o.founded })}
            {info?.note ? ` (${info.note})` : ""}
          </div>
          <p className="mt-4 max-w-2xl text-zinc-300">{info?.notes}</p>
          <div className="mt-6 flex gap-2">
            {ORGANIZATIONS.filter((x) => x.code !== o.code).map((x) => (
              <Link
                key={x.code}
                href={href(`/organizations/${x.code.toLowerCase()}`)}
                className="rounded-md border border-line px-3 py-1 text-sm font-semibold hover:border-mute"
                style={{ color: x.color }}
              >
                {x.code}
              </Link>
            ))}
          </div>
        </div>
        <figure className="w-full shrink-0 lg:w-[440px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset(o.belt.src)}
            alt={fmt(t.orgs.beltAlt, { org: o.code })}
            className="w-full rounded-xl bg-white object-contain"
          />
          <figcaption className="mt-2 text-[11px] text-mute">
            {fmt(t.orgs.beltAlt, { org: o.code })} ·{" "}
            <a
              href={o.belt.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-white"
            >
              {o.belt.author}
            </a>
            ,{" "}
            {o.belt.licenseUrl ? (
              <a
                href={o.belt.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white"
              >
                {o.belt.license}
              </a>
            ) : (
              o.belt.license
            )}
            , Wikimedia Commons
          </figcaption>
        </figure>
      </section>

      <Card title={fmt(t.orgs.worldChampions, { org: o.code })}>
        <ul>
          {rows.map(({ division, champion: c }) => (
            <li
              key={division.slug}
              className="flex items-center justify-between gap-4 border-t border-line px-5 py-3 first:border-t-0"
            >
              <span className="w-32 shrink-0 text-sm text-mute sm:w-48">
                {div(division.slug)}
              </span>
              {c ? (
                <Link
                  href={href(`/fighters/${c.slug}`)}
                  className="min-w-0 flex-1 hover:text-blood"
                >
                  <span className="font-semibold">
                    {flag(c.country)} {c.name}
                  </span>
                  <span className="ml-2 inline-block text-xs text-mute">
                    {record(c.record)}
                  </span>
                  {c.titles?.length === 4 && (
                    <span className="block text-xs font-bold uppercase text-amber-300 sm:ml-2 sm:inline">
                      {t.common.undisputed}
                    </span>
                  )}
                </Link>
              ) : (
                <span className="flex-1 text-sm text-mute">
                  {t.orgs.vacant}
                </span>
              )}
              {c && (
                <span className="font-display text-xl tabular">
                  {Math.round(c.rating)}
                </span>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
