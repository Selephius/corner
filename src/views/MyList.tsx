import type { Metadata } from "next";
import { SuggestButton } from "@/components/Suggest";
import { MyListView, type ListFight, type ListFighter } from "@/components/MyListView";
import { record } from "@/components/ui";
import { getFighters } from "@/lib/data";
import { pickResults } from "@/lib/pickResults";
import { fightKey } from "@/lib/supabase";
import { getUpcoming } from "@/lib/upcoming";
import { alternates, i18n, type Locale } from "@/i18n";

export function myListMeta(locale: Locale): Metadata {
  const { t } = i18n(locale);
  // a private page: it has nothing to show a search engine
  return { title: t.account.metaTitle, robots: { index: false, follow: false }, alternates: alternates(locale, "/account/") };
}

export default function MyList({ locale }: { locale: Locale }) {
  const { t, div } = i18n(locale);
  const fighters: ListFighter[] = getFighters().map((f) => ({
    slug: f.slug,
    name: f.name,
    img: f.image?.src ?? null,
    sub: `${div(f.division)} · ${Math.round(f.rating)} · ${record(f.record)}`,
  }));
  const fights: ListFight[] = getUpcoming("0000-00-00").flatMap((e) =>
    e.bouts.filter((b) => b.a.fighter && b.b.fighter).map((b) => ({ key: fightKey(e.date, b.a.name, b.b.name), date: e.date, a: b.a.fighter!.name, b: b.b.fighter!.name })),
  );
  // the next scheduled fight of every tracked fighter, for the followed list
  const next: Record<string, { date: string; vs: string }> = {};
  for (const e of getUpcoming("0000-00-00"))
    for (const b of e.bouts)
      for (const [me, vs] of [[b.a, b.b], [b.b, b.a]] as const)
        if (me.fighter && !next[me.fighter.slug]) next[me.fighter.slug] = { date: e.date, vs: vs.fighter?.name ?? vs.name };
  const results = pickResults();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-5xl uppercase">{t.account.pageTitle}</h1>
      <MyListView fighters={fighters} fights={fights} results={results} next={next} />
      <div className="border-t border-line pt-6"><SuggestButton missing /></div>
    </div>
  );
}
