import Link from "@/components/Link";

export function Logo({ size = "md", href = "/" }: { size?: "md" | "xl"; href?: string }) {
  const cls = size === "xl" ? "text-7xl md:text-9xl" : "text-3xl";
  return (
    <Link href={href} aria-label="CORNER. home" className={`shrink-0 font-display uppercase tracking-wide leading-none ${cls}`}>
      <span className="rgb-split">CORNER</span>
      <span className="text-blood">.</span>
    </Link>
  );
}
