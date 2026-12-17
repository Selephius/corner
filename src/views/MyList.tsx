import type { Metadata } from "next";
import { SuggestButton } from "@/components/Suggest";
import { MyListView, type ListFight, type ListFighter, type ListResult } from "@/components/MyListView";
import { record } from "@/components/ui";
import { getFighters } from "@/lib/data";
import { fightKey, slug } from "@/lib/supabase";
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
  const all = getFighters();
  const fights: ListFight[] = getUpcoming("0000-00-00").flatMap((e) =>
    e.bouts.filter((b) => b.a.fighter && b.b.fighter).map((b) => ({ key: fightKey(e.date, b.a.name, b.b.name), date: e.date, a: b.a.fighter!.name, b: b.b.fighter!.name })),
  );
  // the next scheduled fight of every tracked fighter, for the followed list
  const next: Record<string, { date: string; vs: string }> = {};
  for (const e of getUpcoming("0000-00-00"))
    for (const b of e.bouts)
      for (const [me, vs] of [[b.a, b.b], [b.b, b.a]] as const)
        if (me.fighter && !next[me.fighter.slug]) next[me.fighter.slug] = { date: e.date, vs: vs.fighter?.name ?? vs.name };
  // results of recent bouts between two tracked fighters, so a pick can be marked right or wrong
  // (fan picks started in 2026; the date may differ by a day or two from the schedule)
  const results: ListResult[] = [];
  for (const f of all)
    for (const b of f.bouts) {
      if (b.date < "2026-01-01") break; // newest first
      if (!b.opponent.slug || f.slug > b.opponent.slug || (b.result !== "W" && b.result !== "L" && b.result !== "D")) continue;
      const won = b.result === "W" ? "a" : b.result === "L" ? "b" : null;
      // both orders, because the schedule may name either fighter first
      results.push({ pair: `${slug(f.name)}-${slug(b.opponent.name)}`, date: b.date, a: f.name, b: b.opponent.name, won });
      results.push({ pair: `${slug(b.opponent.name)}-${slug(f.name)}`, date: b.date, a: b.opponent.name, b: f.name, won: won && (won === "a" ? "b" : "a") });
    }
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-5xl uppercase">{t.account.pageTitle}</h1>
      <MyListView fighters={fighters} fights={fights} results={results} next={next} />
      <div className="border-t border-line pt-6"><SuggestButton missing /></div>
    </div>
  );
}
