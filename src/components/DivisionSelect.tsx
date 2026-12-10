"use client";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/client";

/** Compact division picker for phones and tablets (the sidebar list is shown from `lg` up). */
export function DivisionSelect({ current, label, options }: { current: string; label: string; options: { key: string; name: string }[] }) {
  const router = useRouter();
  const { href } = useI18n();
  return (
    <label className="block lg:hidden">
      <span className="sr-only">{label}</span>
      <select
        value={current}
        onChange={(e) => router.push(href(`/rankings/${e.target.value}/`))}
        className="w-full rounded-lg border border-line bg-panel px-3 py-2.5 text-base font-semibold"
      >
        {options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.name}
          </option>
        ))}
      </select>
    </label>
  );
}
