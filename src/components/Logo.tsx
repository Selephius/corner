import Link from "next/link";

export function Logo({ size = "md" }: { size?: "md" | "xl" }) {
  const cls = size === "xl" ? "text-7xl md:text-9xl" : "text-3xl";
  return (
    <Link href="/" aria-label="CORNER. home" className={`font-display uppercase tracking-wide leading-none ${cls}`}>
      <span className="rgb-split">CORNER</span>
      <span className="text-blood">.</span>
    </Link>
  );
}
