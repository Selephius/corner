"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/client";

interface SearchData {
  fighters: { s: string; n: string; d: string; c: string; t: string }[];
  divisions: string[];
}
interface SearchItem {
  kind: "fighter" | "division";
  href: string;
  label: string;
  sub: string;
  terms: string;
}
let dataPromise: Promise<SearchData | null> | null = null;
const loadData = () =>
  (dataPromise ??= fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/search.json`)
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => ((dataPromise = null), null)));

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function CommandK() {
  const { t, href, div } = useI18n();
  const [data, setData] = useState<SearchData | null>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (open && !data) loadData().then(setData);
    if (open) {
      setQ("");
      setSel(0);
      setTimeout(() => input.current?.focus(), 0);
    }
  }, [open]);

  const items = useMemo<SearchItem[]>(
    () =>
      data
        ? [
            ...data.fighters.map((f) => ({ kind: "fighter" as const, href: href(`/fighters/${f.s}`), label: f.n, sub: `${div(f.d)} · ${f.c}`, terms: f.t })),
            ...data.divisions.map((d) => ({ kind: "division" as const, href: href(`/rankings/${d}`), label: div(d), sub: t.search.rankings, terms: `${div(d)} ${d.replace(/-/g, " ")}` })),
          ]
        : [],
    [data, href, div, t],
  );

  const results = useMemo(() => {
    const n = norm(q.trim());
    if (!n) return items.filter((i) => i.kind === "fighter").slice(0, 8);
    return items
      .map((i) => {
        const t = norm(i.terms);
        const score = t.startsWith(n) ? 3 : t.split(" ").some((w) => w.startsWith(n)) ? 2 : t.includes(n) ? 1 : 0;
        return { i, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((x) => x.i);
  }, [q, items]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        onPointerEnter={() => void loadData()}
        aria-label={t.search.aria}
        className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-line bg-panel px-3 py-2 text-sm text-mute hover:border-mute sm:gap-3 sm:py-1.5"
      >
        <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4 shrink-0 fill-current"><path d="M8.5 2a6.5 6.5 0 0 1 5.18 10.43l4.2 4.2-1.25 1.25-4.2-4.2A6.5 6.5 0 1 1 8.5 2Zm0 1.8a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Z" /></svg>
        <span className="hidden whitespace-nowrap lg:inline xl:hidden 2xl:inline">{t.search.button}</span>
        <span className="hidden whitespace-nowrap sm:inline lg:hidden xl:inline 2xl:hidden">{t.search.short}</span>
        <kbd className="hidden rounded border border-line px-1.5 text-[10px] [@media(hover:hover)_and_(pointer:fine)]:lg:inline xl:!hidden [@media(hover:hover)_and_(pointer:fine)]:2xl:!inline">Ctrl K</kbd>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/70 p-4 pt-[12vh]" onClick={() => setOpen(false)}>
          <div className="mx-auto max-w-xl overflow-hidden rounded-xl border border-line bg-panel shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <input
              ref={input}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setSel(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") setSel((s) => Math.min(s + 1, results.length - 1));
                if (e.key === "ArrowUp") setSel((s) => Math.max(s - 1, 0));
                if (e.key === "Enter" && results[sel]) go(results[sel].href);
              }}
              placeholder={t.search.placeholder}
              className="w-full border-b border-line bg-transparent px-5 py-4 text-lg outline-none placeholder:text-mute"
            />
            <ul className="max-h-[50vh] overflow-y-auto py-2">
              {results.length === 0 && <li className="px-5 py-3 text-sm text-mute">{data ? t.search.none : t.search.loading}</li>}
              {results.map((r, i) => (
                <li key={r.href}>
                  <button
                    onMouseEnter={() => setSel(i)}
                    onClick={() => go(r.href)}
                    className={`flex w-full items-center justify-between px-5 py-2.5 text-left ${i === sel ? "bg-panel-2" : ""}`}
                  >
                    <span className="font-medium">{r.label}</span>
                    <span className="text-xs uppercase tracking-wider text-mute">{r.sub}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
