import { ImageResponse } from "next/og";
import { getFightPage, getFightPages, predictFightPage } from "@/lib/fights";
import { divisionName, type Fighter } from "@/lib/data";
import { ogFonts, photoOf } from "@/lib/og";

// Share card for a fight page at /og/fight/<a>-vs-<b>.png: both corners as a poster, the win chance as the floor.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => getFightPages().map((p) => ({ file: `${p.key}.png` }));

const RED = "#e0313b", BLUE = "#2f7beb", INK = "#0f1422", MUTE = "#8b8b96";
const credit = (f: Fighter) => (f.image ? `${f.image.author} · ${f.image.license}` : "");
const rec = (f: Fighter) => `${f.record[0]}-${f.record[1]}-${f.record[2]}`;

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const p = getFightPage((await params).file.replace(/\.png$/, ""));
  if (!p) return new Response("Not found", { status: 404 });
  const pred = predictFightPage(p);
  const pa = Math.round(pred.pA * 100);
  const [ia, ib] = await Promise.all([photoOf(p.a.image?.src, 600, 630), photoOf(p.b.image?.src, 600, 630)]);
  const when = p.date ? new Date(`${p.date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "Dream fight";
  const credits = [p.a, p.b].map(credit).filter(Boolean).join("  |  ");
  const corner = (f: Fighter, photo: string | null, side: "a" | "b") => (
    <div style={{ display: "flex", position: "relative", width: 600, height: 630, background: INK }}>
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} width={600} height={630} style={{ objectFit: "cover", objectPosition: "50% 20%", opacity: 0.85 }} alt="" />
      )}
      <div style={{ display: "flex", position: "absolute", top: 0, left: 0, width: 600, height: 630, backgroundImage: `linear-gradient(180deg, rgba(15,20,34,0.8) 0%, rgba(15,20,34,0.05) 25%, rgba(15,20,34,0.6) 45%, rgba(15,20,34,0.93) 62%, ${INK} 80%)` }} />
      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: side === "a" ? 56 : 40, right: side === "a" ? 40 : 56, bottom: 172, alignItems: side === "a" ? "flex-start" : "flex-end" }}>
        <div style={{ display: "flex", fontSize: 26, color: "#c9ccd4" }}>{`${rec(f)} · ${f.record[3]} KO`}</div>
        <div style={{ display: "flex", fontSize: 70, fontFamily: "Display", fontWeight: 800, lineHeight: 1, textTransform: "uppercase", marginTop: 6, textAlign: side === "a" ? "left" : "right" }}>{f.name}</div>
      </div>
    </div>
  );
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: INK, color: "#eceef2", fontFamily: "Text" }}>
        {corner(p.a, ia, "a")}
        {corner(p.b, ib, "b")}
        <div style={{ display: "flex", position: "absolute", top: 40, left: 56, right: 56, justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 40, fontFamily: "Display", fontWeight: 800 }}>
            CORNER<span style={{ color: RED }}>.</span>
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#c9ccd4" }}>{`${divisionName(p.a.division)} · ${when}`}</div>
        </div>
        <div style={{ display: "flex", position: "absolute", top: 196, left: 0, right: 0, justifyContent: "center", fontSize: 64, fontFamily: "Display", fontWeight: 800, color: "#eceef2" }}>VS</div>
        <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 56, right: 56, bottom: 44 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div style={{ display: "flex", fontSize: 80, fontFamily: "Display", fontWeight: 800, lineHeight: 1 }}>{`${pa} %`}</div>
            <div style={{ display: "flex", fontSize: 22, color: MUTE }}>Win chance from the ratings</div>
            <div style={{ display: "flex", fontSize: 80, fontFamily: "Display", fontWeight: 800, lineHeight: 1 }}>{`${100 - pa} %`}</div>
          </div>
          <div style={{ display: "flex", height: 14, marginTop: 14 }}>
            <div style={{ display: "flex", width: `${pa}%`, background: RED }} />
            <div style={{ display: "flex", flex: 1, background: BLUE }} />
          </div>
        </div>
        {credits && <div style={{ display: "flex", position: "absolute", left: 56, bottom: 12, fontSize: 14, color: MUTE }}>{`Photos: ${credits} · Wikimedia Commons`}</div>}
      </div>
    ),
    { width: 1200, height: 630, fonts: await ogFonts() },
  );
}
