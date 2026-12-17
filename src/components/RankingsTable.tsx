"use client";
import Link from "@/components/Link";
import { useMemo, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from "@tanstack/react-table";
import { Avatar, Belts, FormDots, Movement, RegionalBadges, flag } from "./ui";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n";

export interface TableRow {
  rank: number;
  movement: number | null;
  slug: string;
  name: string;
  nick?: string;
  country: string;
  age: number | null;
  division: string;
  record: string;
  koPct: number;
  rating: number;
  rd: number;
  form: ("W" | "L" | "D" | "NC")[];
  titles: string[];
  regional: string[];
  image: string | null;
}

const REGIONS: Record<"all" | "czsk" | "europe" | "americas" | "asia", string[] | null> = {
  all: null,
  czsk: ["CZ", "SK"],
  europe: ["GB", "IE", "UA", "DE", "FR", "PL", "CZ", "SK", "RU", "ES", "IT", "BE", "NL", "BY", "LT", "LV", "SE", "NO", "DK", "HU", "RO", "BG", "HR", "RS", "BA", "AM", "GE", "AZ", "TR"],
  americas: ["US", "MX", "CA", "PR", "DO", "CU", "AR", "VE", "CO", "NI", "PA", "BR", "PE", "CL", "JM", "HT", "EC", "UY"],
  asia: ["JP", "PH", "CN", "KZ", "UZ", "AU", "NZ", "KR", "TH", "ID", "IN", "MN", "TJ", "KG"],
};
type Region = keyof typeof REGIONS;

const h = createColumnHelper<TableRow>();
const FIRST = 15;

export function RankingsTable({ rows, showDivision }: { rows: TableRow[]; showDivision?: boolean }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const { t, href, div, plural } = useI18n();
  const [region, setRegion] = useState<Region>("all");
  const [prospects, setProspects] = useState(false);
  const [champs, setChamps] = useState(false);
  const [q, setQ] = useState("");
  const [more, setMore] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  // the plain ranking (no sort, no filter) is shown in tiers: top 5 large, 6–15, then the rest on request
  const pristine = sorting.length === 0 && !q && region === "all" && !prospects && !champs;
  const tiers = pristine;

  const data = useMemo(() => {
    const allowed = REGIONS[region];
    return rows.filter(
      (r) =>
        (!allowed || allowed.includes(r.country)) &&
        (!prospects || (r.age !== null && r.age <= 25)) &&
        (!champs || r.titles.length > 0) &&
        (!q || r.name.toLowerCase().includes(q.toLowerCase())),
    );
  }, [rows, region, prospects, champs, q]);

  const cls = (meta: unknown) => (meta as { cls?: string } | undefined)?.cls ?? "";
  const columns = useMemo(
    () => [
      h.accessor("rank", {
        id: "rank",
        header: "#",
        cell: (c) => (
          <div className="flex items-center gap-1 sm:gap-3">
            <span className="w-6 font-display text-xl tabular">{c.getValue()}</span>
            <span className="w-8 sm:w-10">
              <Movement m={c.row.original.movement} isNew={t.common.isNew} />
            </span>
          </div>
        ),
      }),
      h.accessor("name", {
        id: "name",
        header: t.table.fighter,
        cell: (c) => {
          const r = c.row.original;
          return (
            <Link href={href(`/fighters/${r.slug}`)} className="group flex items-center gap-2 sm:gap-3">
              {tiers && r.rank <= 5 ? (
                <span className="shrink-0"><Avatar name={r.name} image={r.image} size={52} /></span>
              ) : (
                <span className="hidden shrink-0 sm:block"><Avatar name={r.name} image={r.image} size={36} /></span>
              )}
              <span>
                <span className={`font-semibold group-hover:text-blood ${tiers && r.rank <= 5 ? "text-lg" : ""}`}><span title={r.country}>{flag(r.country)}</span> {r.name}</span>
                {r.titles.length > 0 && (
                  <span className="ml-2 align-middle"><Belts titles={r.titles} undisputed={t.common.undisputed} /></span>
                )}
                {r.regional.length > 0 && (
                  <span className="ml-2 align-middle"><RegionalBadges codes={r.regional} labels={t.orgs.regional.badge} /></span>
                )}
                {r.nick && <span className="hidden text-xs text-mute sm:block">“{r.nick}”</span>}
                <span className="block text-xs text-mute tabular sm:hidden">{r.record}</span>
              </span>
            </Link>
          );
        },
      }),
      ...(showDivision ? [h.accessor("division", { id: "division", header: t.table.division, meta: { cls: "hidden md:table-cell" }, cell: (c) => <span className="whitespace-nowrap text-sm text-mute">{div(c.getValue())}</span> })] : []),
      h.accessor("age", { id: "age", header: t.table.age, meta: { cls: "hidden sm:table-cell" }, cell: (c) => <span className="tabular">{c.getValue() ?? "—"}</span> }),
      h.accessor("record", { id: "record", header: t.table.record, enableSorting: false, meta: { cls: "hidden sm:table-cell" }, cell: (c) => <span className="whitespace-nowrap tabular">{c.getValue()}</span> }),
      h.accessor("koPct", { id: "koPct", header: t.table.ko, meta: { cls: "hidden lg:table-cell" }, cell: (c) => <span className="tabular">{c.getValue()}%</span> }),
      h.accessor("form", { id: "form", header: t.table.form, enableSorting: false, meta: { cls: "hidden md:table-cell" }, cell: (c) => <FormDots form={c.getValue()} /> }),
      h.accessor("rating", {
        id: "rating",
        header: t.table.rating,
        cell: (c) => (
          <span className="tabular font-display text-xl">{Math.round(c.getValue())}</span>
        ),
      }),
    ],
    [showDivision, t, href, div, tiers],
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const chip = (on: boolean) =>
    `rounded-full border px-3 py-1 text-xs font-semibold ${on ? "border-canvas bg-canvas text-ink" : "border-line text-mute hover:text-white"}`;

  return (
    <div>
      <div className="flex items-center gap-2 border-b border-line p-4 sm:hidden">
        <button type="button" className={chip(showFilters || !pristine)} onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}>
          {t.table.filters}
        </button>
        <span className="ml-auto text-xs text-mute">{plural(t.table.count, data.length)}</span>
      </div>
      <div className={`${showFilters ? "flex" : "hidden"} flex-wrap items-center gap-2 border-b border-line p-4 sm:flex`}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.table.filter}
          aria-label={t.table.filter}
          className="rounded-lg border border-line bg-ink px-3 py-1.5 text-sm outline-none focus:border-mute"
        />
        <select value={region} onChange={(e) => setRegion(e.target.value as Region)} aria-label={t.table.regions.all} className="rounded-lg border border-line bg-ink px-3 py-1.5 text-sm">
          {(Object.keys(REGIONS) as Region[]).map((r) => (
            <option key={r} value={r}>
              {t.table.regions[r]}
            </option>
          ))}
        </select>
        <button className={chip(prospects)} onClick={() => setProspects((v) => !v)} aria-pressed={prospects}>{t.table.prospects}</button>
        <button className={chip(champs)} onClick={() => setChamps((v) => !v)} aria-pressed={champs}>{t.table.champions}</button>
        <span className="ml-auto hidden text-xs text-mute sm:inline">{plural(t.table.count, data.length)}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="text-xs text-mute">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((hd) => (
                  <th
                    key={hd.id}
                    className={`px-3 py-3 font-semibold sm:px-4 ${cls(hd.column.columnDef.meta)} ${hd.column.getCanSort() ? "cursor-pointer select-none hover:text-white" : ""}`}
                    onClick={hd.column.getToggleSortingHandler()}
                  >
                    {flexRender(hd.column.columnDef.header, hd.getContext())}
                    {{ asc: " ↑", desc: " ↓" }[hd.column.getIsSorted() as string] ?? ""}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.filter((r) => !tiers || more || r.original.rank <= FIRST).map((r) => (
              <tr key={r.id} className={`hover:bg-panel-2 ${tiers && r.original.rank === 6 ? "border-t-2 border-mute/50" : "border-t border-line"}`}>
                {r.getVisibleCells().map((c) => (
                  <td key={c.id} className={`px-3 py-3 sm:px-4 ${cls(c.column.columnDef.meta)}`}>{flexRender(c.column.columnDef.cell, c.getContext())}</td>
                ))}
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-mute">{t.table.empty}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {tiers && data.length > FIRST && (
        <button
          type="button"
          onClick={() => setMore((v) => !v)}
          className="w-full border-t border-line px-5 py-3 text-sm font-semibold text-mute hover:bg-panel-2 hover:text-white"
        >
          {more ? `${t.fighter.showLess} ▴` : `${fmt(t.table.moreRanks, { from: FIRST + 1, to: data.length })} ▾`}
        </button>
      )}
    </div>
  );
}
