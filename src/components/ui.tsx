import Link from "next/link";
import type { ReactNode } from "react";

export function flag(code: string) {
  return code
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

/** Prefix a public asset path with the deploy base path (GitHub Pages serves under /corner). */
export const asset = (p: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${p}`;

export function Avatar({ name, image, size = 40, className = "" }: { name: string; image?: string | null; size?: number; className?: string }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  return image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset(image)}
      alt={name}
      width={size}
      height={size}
      loading="lazy"
      className={`shrink-0 rounded-full border border-line bg-panel-2 object-cover object-top ${className}`}
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      className={`grid shrink-0 place-items-center rounded-full border border-line bg-panel-2 font-display text-mute ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}

export function FormDots({ form }: { form: ("W" | "L" | "D" | "NC")[] }) {
  if (!form.length) return <span className="text-xs text-mute">—</span>;
  return (
    <span className="inline-flex gap-1" aria-label={`Last ${form.length}: ${form.join(" ")}`}>
      {form.map((r, i) => (
        <span
          key={i}
          title={r}
          className={`grid h-5 min-w-5 place-items-center rounded-sm px-0.5 font-sans text-[10px] font-bold text-ink ${
            r === "W" ? "bg-win" : r === "L" ? "bg-loss" : r === "D" ? "bg-draw" : "bg-zinc-600 text-white"
          }`}
        >
          {r}
        </span>
      ))}
    </span>
  );
}

export function Movement({ m }: { m: number | null }) {
  if (m === null) return <span className="text-xs font-semibold text-sky-400">NEW</span>;
  if (m === 0) return <span className="text-xs text-mute">–</span>;
  return m > 0 ? (
    <span className="text-xs font-semibold text-win">▲ {m}</span>
  ) : (
    <span className="text-xs font-semibold text-loss">▼ {-m}</span>
  );
}

export function Card({ title, href, children, className = "" }: { title?: string; href?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-line bg-panel ${className}`}>
      {title && (
        <header className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="font-display text-xl uppercase tracking-wide">{title}</h2>
          {href && (
            <Link href={href} className="text-xs font-semibold uppercase tracking-wider text-mute hover:text-white">
              View all →
            </Link>
          )}
        </header>
      )}
      {children}
    </section>
  );
}

export function Stars({ n }: { n: number }) {
  return (
    <span className="text-amber-400" aria-label={`${n} of 5 stars`}>
      {"★".repeat(n)}
      <span className="text-line">{"★".repeat(5 - n)}</span>
    </span>
  );
}

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const record = (r: [number, number, number, number]) => `${r[0]}-${r[1]}-${r[2]}`;

export const methodLabel = (m: string, round?: number | null) => (round && !["UD", "SD", "MD", "PTS", "Draw", "TD"].includes(m) ? `${m} R${round}` : m);

const ORG_COLORS: Record<string, string> = { WBA: "#d4a72c", WBC: "#22a55a", IBF: "#e5262d", WBO: "#3b82f6" };

/** Belt badge in the organization's color. Four belts collapse into one "Undisputed" badge. */
export function Belts({ titles, size = "sm", long = false }: { titles?: string[]; size?: "sm" | "md"; long?: boolean }) {
  if (!titles?.length) return null;
  const cls = size === "md" ? "px-2 py-0.5 text-xs" : "px-1.5 py-0.5 text-[10px]";
  if (titles.length === 4)
    return (
      <span className={`inline-flex rounded font-bold uppercase tracking-wide text-ink ${cls}`} style={{ background: "linear-gradient(90deg,#d4a72c,#22a55a,#e5262d,#3b82f6)" }}>
        Undisputed
      </span>
    );
  return (
    <span className="inline-flex flex-wrap gap-1">
      {titles.map((t) => (
        <span
          key={t}
          className={`rounded font-bold ${cls}`}
          style={{ color: ORG_COLORS[t] ?? "#fbbf24", background: `${ORG_COLORS[t] ?? "#fbbf24"}22`, boxShadow: `inset 0 0 0 1px ${ORG_COLORS[t] ?? "#fbbf24"}55` }}
        >
          {t}
          {long ? " champion" : ""}
        </span>
      ))}
    </span>
  );
}
