import { Suspense } from "react";
import type { Metadata } from "next";
import { CompareView, type Suggestion } from "@/components/CompareView";
import { getDreamFights, getFighters, getModelAccuracy, type Fighter } from "@/lib/data";
import { getUpcoming } from "@/lib/upcoming";
import { getFightPages } from "@/lib/fights";
import { place } from "@/lib/places";
import { alternates, i18n, type Locale } from "@/i18n";

export const compareMeta = (locale: Locale): Metadata => ({ title: i18n(locale).t.compare.metaTitle, alternates: alternates(locale, "/compare/") });

const side = (f: Fighter) => ({ slug: f.slug, name: f.name, image: f.image?.src ?? null });

export default function Compare({ locale }: { locale: Locale }) {
  const { date, div } = i18n(locale);
  const options = getFighters()
    .map((f) => ({ slug: f.slug, name: f.name }))
    .sort((x, y) => x.name.localeCompare(y.name));
  // with no pair picked, the page offers fights to open: the next cards with both fighters rated, then fans' dream fights
  const upcoming: Suggestion[] = getUpcoming()
    .flatMap((e) => e.bouts.slice(0, 2).map((b) => ({ e, b })))
    .filter(({ b }) => b.a.fighter && b.b.fighter)
    .slice(0, 6)
    .map(({ e, b }) => ({ date: e.date, a: side(b.a.fighter!), b: side(b.b.fighter!), note: `${date(e.date, { day: "numeric", month: "short" })} · ${place(e.place, locale)}` }));
  const wanted: Suggestion[] = getDreamFights()
    .slice(0, 6)
    .map((d) => ({ a: side(d.a), b: side(d.b), note: d.divisions.map(div).join(" / ") }));
  return (
    <Suspense>
      <CompareView options={options} upcoming={upcoming} wanted={wanted} accuracy={getModelAccuracy()} pages={getFightPages().map((p) => p.key)} />
    </Suspense>
  );
}
