import { ImageResponse } from "next/og";
import { divisionName, getRankings, rankingKeys } from "@/lib/data";
import { ogFonts, photoOf } from "@/lib/og";

// Share card for a rankings page at /og/rankings/<division>.png: the top five with their ratings.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => rankingKeys().map((k) => ({ file: `${k}.png` }));

const RED = "#e0313b", GOLD = "#e3b341", INK = "#0f1422", MUTE = "#8b8b96", LINE = "#262c3d";

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const key = (await params).file.replace(/\.png$/, "");
  if (!rankingKeys().includes(key)) return new Response("Not found", { status: 404 });
  const rows = getRankings(key, 5);
  const photos = await Promise.all(rows.map((r) => photoOf(r.fighter.image?.src, 84, 84)));
  const credits = rows.filter((r, i) => photos[i] && r.fighter.image).map((r) => `${r.fighter.image!.author} (${r.fighter.image!.license})`).join(", ");
  const title = key === "women" ? "Women's Pound-for-Pound" : divisionName(key);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: INK, color: "#eceef2", padding: "40px 64px", position: "relative", fontFamily: "Text" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 40, fontFamily: "Display", fontWeight: 800 }}>
            CORNER<span style={{ color: RED }}>.</span>
          </div>
          <div style={{ display: "flex", fontSize: 24, color: MUTE }}>World boxing ratings</div>
        </div>
        <div style={{ display: "flex", fontSize: 64, fontFamily: "Display", fontWeight: 800, textTransform: "uppercase", lineHeight: 1, marginTop: 22, marginBottom: 18 }}>{`${title} top 5`}</div>
        {rows.map((r, i) => (
          <div key={r.fighter.slug} style={{ display: "flex", alignItems: "center", borderTop: `2px solid ${LINE}`, height: 76 }}>
            <div style={{ display: "flex", width: 64, fontSize: 44, fontFamily: "Display", fontWeight: 800, color: i === 0 ? GOLD : "#eceef2" }}>{String(r.rank)}</div>
            {photos[i] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photos[i]!} width={58} height={58} style={{ borderRadius: 29, objectFit: "cover" }} alt="" />
            ) : (
              <div style={{ display: "flex", width: 58, height: 58, borderRadius: 29, background: LINE }} />
            )}
            <div style={{ display: "flex", flex: 1, marginLeft: 22, fontFamily: "Display", fontSize: 44, fontWeight: 800, textTransform: "uppercase" }}>{r.fighter.name}</div>
            <div style={{ display: "flex", fontSize: 26, color: MUTE, marginRight: 32 }}>{`${r.fighter.record[0]}-${r.fighter.record[1]}-${r.fighter.record[2]}`}</div>
            <div style={{ display: "flex", width: 110, justifyContent: "flex-end", fontSize: 44, fontFamily: "Display", fontWeight: 800, color: RED }}>{String(Math.round(r.fighter.rating))}</div>
          </div>
        ))}
        {credits && <div style={{ display: "flex", position: "absolute", left: 64, right: 64, bottom: 10, fontSize: 13, color: MUTE }}>{`Photos: ${credits} · Wikimedia Commons`}</div>}
      </div>
    ),
    { width: 1200, height: 630, fonts: await ogFonts() },
  );
}
