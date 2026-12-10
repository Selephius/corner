import { Suspense } from "react";
import type { Metadata } from "next";
import { CompareView } from "@/components/CompareView";
import { getFighters } from "@/lib/data";
import { alternates, i18n, type Locale } from "@/i18n";

export const compareMeta = (locale: Locale): Metadata => ({ title: i18n(locale).t.compare.metaTitle, alternates: alternates(locale, "/compare/") });

export default function Compare(_props: { locale: Locale }) {
  const options = getFighters()
    .map((f) => ({ slug: f.slug, name: f.name }))
    .sort((x, y) => x.name.localeCompare(y.name));
  return (
    <Suspense>
      <CompareView options={options} />
    </Suspense>
  );
}
