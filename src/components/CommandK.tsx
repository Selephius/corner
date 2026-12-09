"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { SearchItem } from "@/lib/data";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function CommandK({ items }: { items: SearchItem[] }) {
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
    if (open) {
      setQ("");
      setSel(0);
      setTimeout(() => input.current?.focus(), 0);
    }
  }, [open]);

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
        className="flex items-center gap-3 rounded-lg border border-line bg-panel px-3 py-1.5 text-sm text-mute hover:border-mute"
      >
        <span>Search fighters…</span>
        <kbd className="hidden rounded border border-line px-1.5 text-[10px] sm:inline">Ctrl K</kbd>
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
              placeholder="Search fighters, divisions…"
              className="w-full border-b border-line bg-transparent px-5 py-4 text-lg outline-none placeholder:text-mute"
            />
            <ul className="max-h-[50vh] overflow-y-auto py-2">
              {results.length === 0 && <li className="px-5 py-3 text-sm text-mute">No results</li>}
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
