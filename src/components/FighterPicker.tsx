"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useI18n } from "@/i18n/client";

type Option = { slug: string; name: string };
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** A search box with a short list instead of a 400-entry drop-down (ARIA combobox: arrows, Enter, Escape). */
function Combobox({ label, options, value, onPick }: { label: string; options: Option[]; value?: string; onPick: (slug: string) => void }) {
  const { t } = useI18n();
  const id = useId();
  const current = options.find((o) => o.slug === value);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const shown = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    const hits = words.length ? options.filter((o) => words.every((w) => norm(o.name).includes(w))) : options;
    return hits.slice(0, 40);
  }, [q, options]);

  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);
  useEffect(() => {
    const away = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);

  const pick = (o: Option) => {
    setOpen(false);
    setQ("");
    if (o.slug !== value) onPick(o.slug);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, shown.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open && shown[active]) {
      e.preventDefault();
      pick(shown[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setQ("");
    }
  };

  return (
    <div ref={box} className="relative">
      <input
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && shown[active] ? `${id}-${shown[active].slug}` : undefined}
        autoComplete="off"
        spellCheck={false}
        value={open ? q : (current?.name ?? "")}
        placeholder={current?.name ?? t.compare.type}
        onFocus={(e) => {
          setOpen(true);
          e.currentTarget.select();
        }}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onKeyDown={onKey}
        className="w-full rounded-lg border border-line bg-panel px-4 py-3 text-lg font-semibold placeholder:text-canvas/60 focus:border-canvas/60 focus:outline-none"
      />
      {open && (
        <ul id={`${id}-list`} ref={list} role="listbox" aria-label={label} className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-lg border border-line bg-panel py-1 shadow-xl">
          {shown.length === 0 && <li className="px-4 py-3 text-sm text-mute">{t.search.none}</li>}
          {shown.map((o, i) => (
            <li
              key={o.slug}
              id={`${id}-${o.slug}`}
              role="option"
              aria-selected={o.slug === value}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(o)}
              onMouseMove={() => setActive(i)}
              className={`cursor-pointer px-4 py-2 ${i === active ? "bg-panel-2 text-white" : "text-canvas/85"} ${o.slug === value ? "font-semibold" : ""}`}
            >
              {o.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function FighterPicker({ options, a, b }: { options: Option[]; a?: string; b?: string }) {
  const router = useRouter();
  const { t, href } = useI18n();
  const sp = useSearchParams();
  // the current pair is the base (a fight page has it in its address, not in the query)
  const set = (k: "a" | "b", v: string) => {
    const p = new URLSearchParams(sp.toString());
    if (a) p.set("a", a);
    if (b) p.set("b", b);
    p.set(k, v);
    router.push(href(`/compare/?${p.toString()}`));
  };
  return (
    <div className="grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
      <Combobox label={t.compare.fighterA} options={options} value={a} onPick={(v) => set("a", v)} />
      <span className="text-center font-display text-3xl text-blood">VS</span>
      <Combobox label={t.compare.fighterB} options={options} value={b} onPick={(v) => set("b", v)} />
    </div>
  );
}
