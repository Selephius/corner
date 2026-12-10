import { Suspense } from "react";
import type { Metadata } from "next";
import { MatchupsView } from "@/components/MatchupsView";
import { dreamFightCards } from "@/lib/matchups";
import { alternates, i18n, type Locale } from "@/i18n";

export const matchupsMeta = (locale: Locale): Metadata => ({ title: i18n(locale).t.wanted.metaTitle, alternates: alternates(locale, "/matchups/") });

export default function Matchups(_props: { locale: Locale }) {
  return (
    <Suspense>
      <MatchupsView fights={dreamFightCards()} />
    </Suspense>
  );
}
