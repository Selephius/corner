"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from "@tanstack/react-table";
import { FormDots, Movement, flag } from "./ui";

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
  form: ("W" | "L" | "D")[];
  titles: string[];
}

const REGIONS: Record<string, string[] | null> = {
  "All countries": null,
  "Czechia & Slovakia": ["CZ", "SK"],
  Europe: ["GB", "IE", "UA", "DE", "FR", "PL", "CZ", "SK", "RU", "ES", "IT"],
  Americas: ["US", "MX", "CA", "PR", "DO", "CU", "AR", "VE"],
  "Asia & Oceania": ["JP", "PH", "CN", "KZ", "UZ", "AU", "NZ"],
};

const h = createColumnHelper<TableRow>();

export function RankingsTable({ rows, showDivision }: { rows: TableRow[]; showDivision?: boolean }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [region, setRegion] = useState("All countries");
  const [prospects, setProspects] = useState(false);
  const [champs, setChamps] = useState(false);
  const [q, setQ] = useState("");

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

  const columns = useMemo(
    () => [
      h.accessor("rank", {
        header: "#",
        cell: (c) => (
          <div className="flex items-center gap-3">
            <span className="w-6 font-display text-xl tabular">{c.getValue()}</span>
            <span className="w-10">
              <Movement m={c.row.original.movement} />
            </span>
          </div>
        ),
      }),
      h.accessor("name", {
        header: "Fighter",
        cell: (c) => {
          const r = c.row.original;
          return (
            <Link href={`/fighters/${r.slug}`} className="group flex items-center gap-3">
              <span className="text-xl" title={r.country}>{flag(r.country)}</span>
              <span>
                <span className="font-semibold group-hover:text-blood">{r.name}</span>
                {r.titles.length > 0 && (
                  <span className="ml-2 inline-flex gap-1 align-middle">
                    {r.titles.map((t) => (
                      <span key={t} className="rounded bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">{t}</span>
                    ))}
                  </span>
                )}
                {r.nick && <span className="block text-xs text-mute">“{r.nick}”</span>}
              </span>
            </Link>
          );
        },
      }),
      ...(showDivision ? [h.accessor("division", { header: "Division", cell: (c) => <span className="whitespace-nowrap text-sm text-mute">{c.getValue()}</span> })] : []),
      h.accessor("age", { header: "Age", cell: (c) => <span className="tabular">{c.getValue() ?? "—"}</span> }),
      h.accessor("record", { header: "Record", enableSorting: false, cell: (c) => <span className="whitespace-nowrap tabular">{c.getValue()}</span> }),
      h.accessor("koPct", { header: "KO %", cell: (c) => <span className="tabular">{c.getValue()}%</span> }),
      h.accessor("form", { header: "Form", enableSorting: false, cell: (c) => <FormDots form={c.getValue()} /> }),
      h.accessor("rating", {
        header: "Rating",
        cell: (c) => (
          <span className="tabular">
            <span className="font-display text-xl">{Math.round(c.getValue())}</span>
            <span className="ml-1 text-xs text-mute">±{Math.round(c.row.original.rd)}</span>
          </span>
        ),
      }),
    ],
    [showDivision],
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
    `rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${on ? "border-blood bg-blood/15 text-white" : "border-line text-mute hover:text-white"}`;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Filter by name"
          className="rounded-lg border border-line bg-ink px-3 py-1.5 text-sm outline-none focus:border-mute"
        />
        <select value={region} onChange={(e) => setRegion(e.target.value)} className="rounded-lg border border-line bg-ink px-3 py-1.5 text-sm">
          {Object.keys(REGIONS).map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <button className={chip(prospects)} onClick={() => setProspects((v) => !v)}>Prospects ≤ 25</button>
        <button className={chip(champs)} onClick={() => setChamps((v) => !v)}>Champions only</button>
        <span className="ml-auto text-xs text-mute">{data.length} fighters</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="text-xs uppercase tracking-wider text-mute">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((hd) => (
                  <th
                    key={hd.id}
                    className={`px-4 py-3 font-semibold ${hd.column.getCanSort() ? "cursor-pointer select-none hover:text-white" : ""}`}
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
            {table.getRowModel().rows.map((r) => (
              <tr key={r.id} className="border-t border-line hover:bg-panel-2">
                {r.getVisibleCells().map((c) => (
                  <td key={c.id} className="px-4 py-3">{flexRender(c.column.columnDef.cell, c.getContext())}</td>
                ))}
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-mute">No fighters match these filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
