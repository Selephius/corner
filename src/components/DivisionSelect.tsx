"use client";
import { useRouter } from "next/navigation";

/** Compact division picker for phones and tablets (the sidebar list is shown from `lg` up). */
export function DivisionSelect({ current, options }: { current: string; options: { key: string; name: string }[] }) {
  const router = useRouter();
  return (
    <label className="block lg:hidden">
      <span className="sr-only">Division</span>
      <select
        value={current}
        onChange={(e) => router.push(`/rankings/${e.target.value}`)}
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
