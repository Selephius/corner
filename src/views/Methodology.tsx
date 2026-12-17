import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { MOV, REGIONAL_TITLE_STAKES, WEIGHT_MOVE_CARRY } from "@/lib/rating/glicko2";
import { alternates, fmt, i18n, rich, type Locale } from "@/i18n";

export const methodologyMeta = (locale: Locale): Metadata => ({ title: i18n(locale).t.method.metaTitle, alternates: alternates(locale, "/methodology/") });

export default function Methodology({ locale }: { locale: Locale }) {
  const m = i18n(locale).t.method;
  const list = Object.entries(MOV)
    .filter(([k]) => k !== "NC")
    .map(([k, v]) => `${k} ×${v}`)
    .join(", ");
  const H = ({ children }: { children: string }) => <h2 className="font-display text-2xl uppercase text-white">{children}</h2>;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-5xl uppercase">{m.title}</h1>
      <Card>
        <div className="space-y-4 p-6 leading-relaxed text-zinc-300">
          <p>{rich(m.intro)}</p>
          <H>{m.modsH}</H>
          <ul className="list-disc space-y-1 pl-5">
            <li>{rich(fmt(m.mov, { list }))}</li>
            <li>{rich(fmt(m.regional, { pct: Math.round((REGIONAL_TITLE_STAKES - 1) * 100) }))}</li>
            <li>{rich(m.inactivity)}</li>
            <li>{rich(fmt(m.moveUp, { pct: Math.round(WEIGHT_MOVE_CARRY * 100) }))}</li>
          </ul>
          <H>{m.careersH}</H>
          <p>{m.careers}</p>
          <H>{m.probH}</H>
          <p>{m.prob}</p>
          <H>{m.whoH}</H>
          <p>{m.who}</p>
          <H>{m.legendsH}</H>
          <p>{m.legends}</p>
          <H>{m.winsH}</H>
          <p>{m.wins}</p>
        </div>
      </Card>
    </div>
  );
}
