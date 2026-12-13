import path from "node:path";
import { ImageResponse } from "next/og";
import { divisionName, getFighter, getFighters } from "@/lib/data";

// Share card for each fighter at /og/<slug>.png — one image used by every language version of the profile.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => getFighters().map((f) => ({ file: `${f.slug}.png` }));

// The licensed Commons photo (public/img/fighters) goes onto the card as a small JPEG data URL; author and licence are printed on it.
// sharp normalises the file type (a few ".jpg" files are really PNG) and size; without a readable photo the card is text only.
async function photoOf(src: string | undefined) {
  if (!src) return null;
  try {
    const sharp = (await import("sharp")).default;
    const buf = await sharp(path.join(process.cwd(), "public", src))
      .rotate()
      .resize(520, 630, { fit: "cover", position: "top" })
      .flatten({ background: "#0b0b0d" })
      .jpeg({ quality: 82 })
      .toBuffer();
    return `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const f = getFighter((await params).file.replace(/\.png$/, ""));
  if (!f) return new Response("Not found", { status: 404 });
  const [w, l, d, ko] = f.record;
  const photo = await photoOf(f.image?.src);
  const credit = f.image ? `Photo: ${f.image.author} · ${f.image.license} · Wikimedia Commons` : "";
  const big = f.legend ? Math.round(f.peak.rating) : Math.round(f.rating);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#0b0b0d", color: "#f4f4f5", padding: 64, fontFamily: "sans-serif" }}>
        {photo && (
          <div style={{ display: "flex", position: "absolute", top: 0, right: 0, width: 520, height: 630 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} width={520} height={630} style={{ objectFit: "cover", objectPosition: "50% 20%" }} alt="" />
            <div style={{ display: "flex", position: "absolute", top: 0, left: 0, width: 520, height: 630, backgroundImage: "linear-gradient(90deg, #0b0b0d 0%, rgba(11,11,13,0.55) 45%, rgba(11,11,13,0) 100%)" }} />
          </div>
        )}
        <div style={{ display: "flex", alignItems: "baseline", fontSize: 44, fontWeight: 900, letterSpacing: -1 }}>
          CORNER<span style={{ color: "#e5262d" }}>.</span>
          <span style={{ marginLeft: 24, fontSize: 24, color: "#8b8b96", fontWeight: 400 }}>World boxing ratings</span>
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: photo ? 640 : 780 }}>
            <div style={{ display: "flex", fontSize: 28, color: "#8b8b96" }}>
              {`${divisionName(f.division)}${f.legend ? " · Legend" : ""}${f.titles.length ? ` · ${f.titles.join(" · ")}` : ""}`}
            </div>
            <div style={{ display: "flex", fontSize: photo ? 84 : 96, fontWeight: 900, lineHeight: 1, textTransform: "uppercase", marginTop: 8 }}>{f.name}</div>
            <div style={{ display: "flex", fontSize: 40, marginTop: 20 }}>{`${w}-${l}-${d} · ${ko} KO`}</div>
            {photo && (
              <div style={{ display: "flex", alignItems: "baseline", marginTop: 14, marginBottom: 20 }}>
                <div style={{ display: "flex", fontSize: 24, color: "#8b8b96", textTransform: "uppercase", marginRight: 18 }}>{f.legend ? "Peak rating" : "Rating"}</div>
                <div style={{ display: "flex", fontSize: 96, fontWeight: 900, color: f.legend ? "#d4a72c" : "#e5262d", lineHeight: 1 }}>{big}</div>
              </div>
            )}
          </div>
          {!photo && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <div style={{ display: "flex", fontSize: 24, color: "#8b8b96", textTransform: "uppercase" }}>{f.legend ? "Peak rating" : "Rating"}</div>
            <div style={{ display: "flex", fontSize: 150, fontWeight: 900, color: f.legend ? "#d4a72c" : "#e5262d", lineHeight: 1 }}>{big}</div>
          </div>
          )}
        </div>
        {credit && <div style={{ display: "flex", position: "absolute", left: 64, bottom: 24, fontSize: 16, color: "#8b8b96" }}>{credit}</div>}
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
