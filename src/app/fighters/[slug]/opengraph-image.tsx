import { ImageResponse } from "next/og";
import { divisionName, getFighter, getFighters } from "@/lib/data";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "CORNER. fighter card";

export const generateStaticParams = () => getFighters().map((f) => ({ slug: f.slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const f = getFighter((await params).slug)!;
  const [w, l, d, ko] = f.record;
  const big = f.legend ? Math.round(f.peak.rating) : Math.round(f.rating);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#0b0b0d", color: "#f4f4f5", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "baseline", fontSize: 44, fontWeight: 900, letterSpacing: -1 }}>
          CORNER<span style={{ color: "#e5262d" }}>.</span>
          <span style={{ marginLeft: 24, fontSize: 24, color: "#8b8b96", fontWeight: 400 }}>World boxing ratings</span>
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 780 }}>
            <div style={{ display: "flex", fontSize: 28, color: "#8b8b96" }}>
              {`${divisionName(f.division)}${f.legend ? " · Legend" : ""}${f.titles.length ? ` · ${f.titles.join(" · ")}` : ""}`}
            </div>
            <div style={{ display: "flex", fontSize: 96, fontWeight: 900, lineHeight: 1, textTransform: "uppercase", marginTop: 8 }}>{f.name}</div>
            <div style={{ display: "flex", fontSize: 40, marginTop: 20 }}>{`${w}-${l}-${d} · ${ko} KO`}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <div style={{ display: "flex", fontSize: 24, color: "#8b8b96", textTransform: "uppercase" }}>{f.legend ? "Peak rating" : "Rating"}</div>
            <div style={{ display: "flex", fontSize: 150, fontWeight: 900, color: f.legend ? "#d4a72c" : "#e5262d", lineHeight: 1 }}>{big}</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
