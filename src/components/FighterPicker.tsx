"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useI18n } from "@/i18n/client";

export function FighterPicker({ options, a, b }: { options: { slug: string; name: string }[]; a?: string; b?: string }) {
  const router = useRouter();
  const { t, href } = useI18n();
  const sp = useSearchParams();
  const set = (k: "a" | "b", v: string) => {
    const p = new URLSearchParams(sp.toString());
    p.set(k, v);
    router.push(href(`/compare/?${p.toString()}`));
  };
  const sel = "w-full rounded-lg border border-line bg-panel px-4 py-3 text-lg font-semibold";
  return (
    <div className="grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
      <select aria-label={t.compare.fighterA} value={a ?? ""} onChange={(e) => set("a", e.target.value)} className={sel}>
        <option value="" disabled>{t.compare.choose}</option>
        {options.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
      </select>
      <span className="text-center font-display text-3xl text-blood">VS</span>
      <select aria-label={t.compare.fighterB} value={b ?? ""} onChange={(e) => set("b", e.target.value)} className={sel}>
        <option value="" disabled>{t.compare.choose}</option>
        {options.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
      </select>
    </div>
  );
}
