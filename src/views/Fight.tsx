import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CompareView } from "@/components/CompareView";
import { getFighters, getModelAccuracy } from "@/lib/data";
import { getFightPage, getFightPages, predictFightPage } from "@/lib/fights";
import { percent } from "@/components/Prediction";
import { LOCALE_META } from "@/i18n/config";
import { alternates, fmt, i18n, type Locale } from "@/i18n";

// A shareable page for one fight (scheduled or dreamed of): the compare page with the pair fixed, plus its own share card.
export const fightParams = () => getFightPages().map((p) => ({ pair: p.key }));

export function fightMeta(locale: Locale, pair: string): Metadata {
  const p = getFightPage(pair);
  if (!p) return {};
  const { t } = i18n(locale);
  const pa = Math.round(predictFightPage(p).pA * 100);
  const names = { a: p.a.name, b: p.b.name };
  const title = fmt(t.fight.metaTitle, names);
  const description = fmt(t.fight.metaDesc, { ...names, pa: percent(pa, locale), pb: percent(100 - pa, locale) });
  const path = `/fight/${p.key}/`;
  const image = { url: `/og/fight/${p.key}.png`, width: 1200, height: 630, alt: `${p.a.name} ${t.common.vs} ${p.b.name}` };
  const alt = alternates(locale, path);
  return {
    title,
    description,
    alternates: alt,
    openGraph: { siteName: "CORNER.", type: "article", url: alt.canonical, locale: LOCALE_META[locale].intl.replace("-", "_"), title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [{ url: image.url, alt: image.alt }] },
  };
}

export default function Fight({ locale, pair }: { locale: Locale; pair: string }) {
  const p = getFightPage(pair);
  if (!p) notFound();
  const { t } = i18n(locale);
  const options = getFighters()
    .map((f) => ({ slug: f.slug, name: f.name }))
    .sort((x, y) => x.name.localeCompare(y.name));
  return (
    <Suspense>
      <CompareView
        options={options}
        accuracy={getModelAccuracy()}
        pages={getFightPages().map((x) => x.key)}
        fixed={{ a: p.a.slug, b: p.b.slug, title: `${p.a.name} ${t.common.vs} ${p.b.name}`, rounds: p.rounds, date: p.date ?? undefined, country: p.country }}
      />
    </Suspense>
  );
}
