import Link from "@/components/Link";
import type { ReactNode } from "react";

// withdrawn codes that older data still carries → today's country, so no flag image is ever missing
const WITHDRAWN: Record<string, string> = { DD: "DE", UK: "GB", FX: "FR", YU: "RS", CS: "RS", SU: "RU", AN: "CW", VD: "VN", TP: "TL", ZR: "CD", BU: "MM" };

/** SVG flag (emoji flags don't render on Windows). Codes are ISO 3166-1 alpha-2. */
export function flag(code: string | null | undefined) {
  if (!code || !/^[A-Z]{2}$/i.test(code)) return null;
  const up = code.toUpperCase();
  const c = WITHDRAWN[up] ?? up;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/flags/${c}.svg`}
      alt={c}
      title={c}
      width={18}
      height={12}
      className="inline-block h-[0.75em] w-auto rounded-[2px] align-[-0.02em] shadow-[0_0_0_1px_rgba(255,255,255,0.12)]"
    />
  );
}

/** Prefix a public asset path with the deploy base path (GitHub Pages serves under /corner). */
export const asset = (p: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${p}`;

/**
 * Small WebP version of a local photo (made by scripts/thumbs.mjs): "s" 128×128 for avatars,
 * "p" 256×336 portraits, "belts" 640 px wide. Other sources are returned unchanged.
 */
export function thumb(src: string, kind: "s" | "p" | "belts") {
  const m = src.match(/^\/img\/(fighters|special-belts)\/(.+)\.(jpe?g|png|webp)$/i);
  return m ? `/thumbs/${kind}/${m[2]}.webp` : src;
}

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
      src={asset(size <= 64 ? thumb(image, "s") : image)}
      alt={name}
      width={size}
      height={size}
      loading="lazy"
      className={`shrink-0 rounded-full border border-line bg-panel-2 object-cover object-top ${className}`}
      style={{ width: size, height: size }}
    />
  ) : (
    <Silhouette name={name} initials={initials} size={size} className={`rounded-full ${className}`} />
  );
}

/** Placeholder for fighters without a freely licensed photo. */
export function Silhouette({ name, initials, size, className = "", tall = false }: { name: string; initials: string; size: number; className?: string; tall?: boolean }) {
  const w = size;
  const h = tall ? Math.round(size * 1.27) : size;
  return (
    <span
      role="img"
      aria-label={name}
      title={name}
      className={`relative inline-block shrink-0 overflow-hidden border border-line bg-gradient-to-b from-panel-2 to-ink ${className}`}
      style={{ width: w, height: h }}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 h-full w-full text-zinc-700">
        <circle cx="50" cy="38" r="17" fill="currentColor" />
        <path d="M14 100c0-22 16-36 36-36s36 14 36 36z" fill="currentColor" />
      </svg>
      {size >= 56 && (
        <span className="absolute inset-x-0 bottom-[8%] text-center font-display tracking-wide text-zinc-400" style={{ fontSize: size * 0.16 }}>
          {initials}
        </span>
      )}
    </span>
  );
}

export function FormDots({ form }: { form: ("W" | "L" | "D" | "NC")[] }) {
  if (!form.length) return <span className="text-xs text-mute">—</span>;
  return (
    <span className="inline-flex gap-0.5 sm:gap-1" aria-label={form.join(" ")}>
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

export function Movement({ m, isNew = "NEW" }: { m: number | null; isNew?: string }) {
  if (m === null) return <span className="text-xs font-semibold text-sky-400">{isNew}</span>;
  if (m === 0) return <span className="text-xs text-mute">–</span>;
  return m > 0 ? (
    <span className="text-xs font-semibold text-win">▲ {m}</span>
  ) : (
    <span className="text-xs font-semibold text-loss">▼ {-m}</span>
  );
}

export function Card({ title, href, more = "View all", children, className = "" }: { title?: string; href?: string; more?: string; children: ReactNode; className?: string }) {
  // no box: the section sits on the page under a hairline, so a few blocks don't look like a pile of identical cards
  return (
    <section className={`border-t border-line ${className}`}>
      {title && (
        <header className="flex items-baseline justify-between gap-4 px-4 pb-2 pt-4 sm:px-5">
          <h2 className="font-display text-2xl uppercase">
            {/* "Title · 45 bouts": the count goes smaller, so long titles stay on one line on phones */}
            {title.split(" · ")[0]}
            {title.includes(" · ") && (
              <span className="ml-2 text-lg text-mute">{title.split(" · ").slice(1).join(" · ")}</span>
            )}
          </h2>
          {href && (
            <Link href={href} className="shrink-0 text-sm text-mute underline decoration-line underline-offset-4 hover:text-canvas">
              {more}
            </Link>
          )}
        </header>
      )}
      {children}
    </section>
  );
}

export function Stars({ n, label }: { n: number; label?: string }) {
  return (
    <span className="shrink-0 text-amber-400" role="img" aria-label={label ?? `${n} of 5 stars`}>
      {"★".repeat(n)}
      <span className="text-line">{"★".repeat(5 - n)}</span>
    </span>
  );
}


export const record = (r: [number, number, number, number]) => `${r[0]}-${r[1]}-${r[2]}`;

export const methodLabel = (m: string, round?: number | null) => (round && !["UD", "SD", "MD", "PTS", "Draw", "TD"].includes(m) ? `${m} R${round}` : m);

const ORG_COLORS: Record<string, string> = { WBA: "#d4a72c", WBC: "#22a55a", IBF: "#e5262d", WBO: "#3b82f6" };

/** Belt badge in the organization's color. Four belts collapse into one "Undisputed" badge. */
export function Belts({
  titles,
  size = "sm",
  long,
  undisputed = "Undisputed",
}: {
  titles?: string[];
  size?: "sm" | "md";
  /** template for the long label, e.g. "{org} champion" */
  long?: string;
  undisputed?: string;
}) {
  if (!titles?.length) return null;
  const cls = size === "md" ? "px-2 py-0.5 text-xs" : "px-1.5 py-0.5 text-[10px]";
  if (titles.length === 4)
    return (
      <span className={`inline-flex rounded bg-gold font-bold text-ink ${cls}`}>
        {undisputed}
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
          {long ? long.replace("{org}", t) : t}
        </span>
      ))}
    </span>
  );
}

const REGIONAL_COLORS: Record<string, string> = { EBU: "#4c7bd9", BRITISH: "#c9a227", COMMONWEALTH: "#2fa57a" };

/** European (EBU), British and Commonwealth titles: quiet outline badges, a step below the world-title belts. */
export function RegionalBadges({ codes, labels, size = "sm" }: { codes?: string[]; labels: Record<string, string>; size?: "sm" | "md" }) {
  if (!codes?.length) return null;
  const cls = size === "md" ? "px-2 py-0.5 text-xs" : "px-1.5 py-0.5 text-[10px]";
  return (
    <span className="inline-flex flex-wrap gap-1">
      {codes.map((c) => (
        <span key={c} className={`inline-flex items-center gap-1.5 rounded border border-line font-semibold text-canvas/85 ${cls}`}>
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: REGIONAL_COLORS[c] }} aria-hidden />
          {labels[c] ?? c}
        </span>
      ))}
    </span>
  );
}
