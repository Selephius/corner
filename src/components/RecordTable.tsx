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

type Filter = "all" | "W" | "L" | "T";
const KO = ["KO", "TKO", "RTD"];
const KEEP_FLAT = 15; // short careers stay one plain list
const SPAN = 5; // long careers are split into five-year periods

/** "W-L-D, n KO" for a set of bouts */
function summary(rows: RecordRow[], ko: string) {
  const w = rows.filter((b) => b.r === "W").length;
  const l = rows.filter((b) => b.r === "L").length;
  const d = rows.filter((b) => b.r === "D").length;
  const k = rows.filter((b) => b.r === "W" && KO.includes(b.m)).length;
  return `${w}-${l}-${d}, ${ko.replace("{n}", String(k))}`;
}

export function RecordTable({ rows }: { rows: RecordRow[] }) {
  const { t, href, date } = useI18n();
  const c = t.fighter.cols;
  const [filter, setFilter] = useState<Filter>("all");
  const no = new Map(rows.map((b, i) => [b, b.n ?? rows.length - i]));
  const match = (b: RecordRow) => filter === "all" || (filter === "T" ? b.t : b.r === filter);
  // newest first; periods like 2015–2019, the newest one open
  const flat = rows.length <= KEEP_FLAT;
  const groups: { key: string; label: string; rows: RecordRow[] }[] = [];
  for (const b of rows) {
    const y = Number(b.d.slice(0, 4));
    const from = flat ? 0 : y - (y % SPAN);
    const key = String(from);
    let g = groups.at(-1);
    if (!g || g.key !== key) groups.push((g = { key, label: `${from}–${from + SPAN - 1}`, rows: [] }));
    g.rows.push(b);
  }
  const [open, setOpen] = useState<Set<string>>(() => new Set(groups.slice(0, 1).map((g) => g.key)));
  const toggle = (k: string) => setOpen((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const allOpen = groups.every((g) => open.has(g.key));
  const counts: Record<Filter, number> = {
    all: rows.length,
    W: rows.filter((b) => b.r === "W").length,
    L: rows.filter((b) => b.r === "L").length,
    T: rows.filter((b) => b.t).length,
  };
  const filters: { k: Filter; label: string }[] = [
    { k: "all", label: t.fighter.filterAll },
    { k: "W", label: t.fighter.filterWins },
    { k: "L", label: t.fighter.filterLosses },
    { k: "T", label: t.fighter.filterTitles },
  ];
  const row = (b: RecordRow) => (
    <tr key={no.get(b)} className={`border-t border-line ${b.r === "L" ? "bg-loss/[0.06]" : ""}`}>
      {/* a gold edge marks world title fights, so they stand out while scanning */}
      <td className={`py-2.5 pl-4 pr-1 text-mute tabular sm:px-4 ${b.t ? "shadow-[inset_3px_0_0_var(--color-gold)]" : ""}`}>{no.get(b)}</td>
      <td className="px-1 py-2.5 sm:px-4"><FormDots form={[b.r]} /></td>
      <td className="px-2 py-2.5 sm:whitespace-nowrap sm:px-4">
        {b.o ? (
          <Link href={href(`/fighters/${b.o}`)} className="font-semibold hover:text-blood">{b.on}</Link>
        ) : b.ow ? (
          <a href={b.ow} target="_blank" rel="noopener noreferrer" className="hover:text-white" title="Wikipedia">
            {b.on} <span className="text-[10px] text-mute">↗</span>
          </a>
        ) : (
          b.on
        )}
        {/* phones: date and place under the name instead of extra columns that would scroll sideways */}
        <div className="mt-0.5 text-xs text-mute sm:hidden">
          {date(b.d)}
          {b.l && <> · {b.c && <span className="mr-1">{flag(b.c)}</span>}{b.l}</>}
        </div>
      </td>
      <td className="whitespace-nowrap px-2 py-2.5 tabular sm:px-4">
        {b.m === "Draw" ? t.common.draw : methodLabel(b.m, b.rd)}
        {b.rs && <span className="text-mute"> ({b.rs})</span>}
      </td>
      <td className="hidden whitespace-nowrap px-4 py-2.5 text-mute sm:table-cell">{date(b.d)}</td>
      <td className="hidden min-w-48 px-4 py-2.5 text-mute sm:table-cell">
        {b.c && <span className="mr-1">{flag(b.c)}</span>}
        {b.l}
      </td>
      <td className="hidden min-w-56 px-4 py-2.5 text-xs text-mute sm:table-cell">
        {b.t && <span className="mr-1 text-gold">★</span>}
        {b.x}
      </td>
      <td className={`hidden px-4 py-2.5 font-semibold tabular sm:table-cell ${b.dl > 0.5 ? "text-win" : b.dl < -0.5 ? "text-loss" : "text-mute"}`}>
        {b.dl > 0 ? "+" : ""}
        {Math.round(b.dl)}
      </td>
    </tr>
  );
  return (
    <>
      <div role="group" aria-label={t.fighter.filterLabel} className="flex flex-wrap items-center gap-2 px-4 pb-1 pt-4 sm:px-5">
        {filters.filter((f) => f.k === "all" || counts[f.k] > 0).map((f) => (
          <button
            key={f.k}
            type="button"
            aria-pressed={filter === f.k}
            onClick={() => setFilter(f.k)}
            className={`rounded-full border px-3 py-1 text-sm ${filter === f.k ? "border-canvas bg-canvas font-semibold text-ink" : "border-line text-mute hover:border-mute hover:text-white"}`}
          >
            {f.label} <span className="tabular opacity-70">{counts[f.k]}</span>
          </button>
        ))}
        {!flat && filter === "all" && (
          <button
            type="button"
            onClick={() => setOpen(allOpen ? new Set(groups.slice(0, 1).map((g) => g.key)) : new Set(groups.map((g) => g.key)))}
            className="ml-auto text-sm text-mute underline-offset-4 hover:text-white hover:underline"
          >
            {allOpen ? t.fighter.collapsePeriods : t.fighter.expandPeriods}
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-mute">
            <tr>
              {[c.no, c.result, c.opponent, c.method, c.date, c.location, c.notes, c.delta].map((x, i) => (
                <th key={x} className={`whitespace-nowrap py-3 font-semibold ${i > 3 ? "hidden px-4 sm:table-cell" : i < 2 ? "pl-4 pr-1 sm:px-4" : "px-2 sm:px-4"}`}>
                  {i === 1 ? <span className="sm:hidden" /> : null}
                  {i === 1 ? <span className="hidden sm:inline">{x}</span> : x}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((g) => {
            const list = g.rows.filter(match);
            if (list.length === 0) return null;
            if (flat) return <tbody key={g.key}>{list.map(row)}</tbody>;
            const isOpen = filter !== "all" || open.has(g.key);
            const titles = g.rows.filter((b) => b.t).length;
            return (
              <tbody key={g.key}>
                <tr className="border-t border-line">
                  <th colSpan={8} className="p-0 text-left font-normal">
                    {/* stays in view while the wide table scrolls sideways on phones */}
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggle(g.key)}
                      className="sticky left-0 flex w-full max-w-[100vw] items-baseline gap-3 px-4 py-3 text-left hover:bg-panel-2 sm:max-w-none sm:px-5"
                    >
                      <span className="font-display text-xl tabular">{g.label}</span>
                      <span className="text-mute tabular">{summary(g.rows, t.fighter.periodKo)}</span>
                      {titles > 0 && <span className="text-gold tabular">★ {titles}</span>}
                      <span className="ml-auto text-mute" aria-hidden="true">{isOpen ? "▴" : "▾"}</span>
                    </button>
                  </th>
                </tr>
                {isOpen && list.map(row)}
              </tbody>
            );
          })}
        </table>
      </div>
    </>
  );
}
