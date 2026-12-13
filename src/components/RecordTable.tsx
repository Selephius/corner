"use client";
// Full professional record. A client component fed with compact rows, so the page's
// server payload carries the data once instead of a large pre-rendered element tree.
import Link from "@/components/Link";
import { useState } from "react";
import { FormDots, flag, methodLabel } from "./ui";
import { useI18n } from "@/i18n/client";

/** One bout, compact keys: n=no, r=result, o=opponent slug, on=name, ow=wiki URL, m=method, rd=round, rs=rounds, d=date, c=country, l=location, x=notes, t=title fight, dl=rating change */
export interface RecordRow {
  n: number | null;
  r: "W" | "L" | "D" | "NC";
  o: string | null;
  on: string;
  ow: string | null;
  m: string;
  rd: number | null;
  rs: number | null;
  d: string;
  c: string | null;
  l: string | null;
  x: string | null;
  t: boolean;
  dl: number;
}

export function RecordTable({ rows }: { rows: RecordRow[] }) {
  const { t, href, date } = useI18n();
  const c = t.fighter.cols;
  const LIMIT = 10;
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, LIMIT);
  return (
    <>
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase tracking-wider text-mute">
          <tr>
            {[c.no, c.result, c.opponent, c.method, c.date, c.location, c.notes, c.delta].map((x) => (
              <th key={x} className="whitespace-nowrap px-4 py-3 font-semibold">{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((b, i) => (
            <tr key={i} className={`border-t border-line ${b.t ? "bg-amber-400/[0.04]" : ""}`}>
              <td className="px-4 py-2.5 text-mute tabular">{b.n ?? rows.length - i}</td>
              <td className="px-4 py-2.5"><FormDots form={[b.r]} /></td>
              <td className="whitespace-nowrap px-4 py-2.5">
                {b.o ? (
                  <Link href={href(`/fighters/${b.o}`)} className="font-semibold hover:text-blood">{b.on}</Link>
                ) : b.ow ? (
                  <a href={b.ow} target="_blank" rel="noopener noreferrer" className="hover:text-white" title="Wikipedia">
                    {b.on} <span className="text-[10px] text-mute">↗</span>
                  </a>
                ) : (
                  b.on
                )}
              </td>
              <td className="whitespace-nowrap px-4 py-2.5 tabular">
                {b.m === "Draw" ? t.common.draw : methodLabel(b.m, b.rd)}
                {b.rs && <span className="text-mute"> ({b.rs})</span>}
              </td>
              <td className="whitespace-nowrap px-4 py-2.5 text-mute">{date(b.d)}</td>
              <td className="min-w-48 px-4 py-2.5 text-mute">
                {b.c && <span className="mr-1">{flag(b.c)}</span>}
                {b.l}
              </td>
              <td className="min-w-56 px-4 py-2.5 text-xs text-mute">
                {b.t && <span className="mr-1 text-amber-300">★</span>}
                {b.x}
              </td>
              <td className={`px-4 py-2.5 font-semibold tabular ${b.dl > 0.5 ? "text-win" : b.dl < -0.5 ? "text-loss" : "text-mute"}`}>
                {b.dl > 0 ? "+" : ""}
                {Math.round(b.dl)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {rows.length > LIMIT && (
      <button
        type="button"
        onClick={() => setAll(!all)}
        className="w-full border-t border-line px-5 py-3 text-sm font-semibold uppercase tracking-wider text-mute hover:bg-panel-2 hover:text-white"
      >
        {all ? `${t.fighter.showLess} ▴` : `${t.fighter.showAll.replace("{n}", String(rows.length))} ▾`}
      </button>
    )}
    </>
  );
}
