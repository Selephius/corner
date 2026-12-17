// Lists free photo candidates on Wikimedia Commons for fighters, for a person to review by hand
// (the automatic fill-photos.mjs only accepts files whose name holds the full name).
// Prints each file with licence, author, size and categories; changes nothing.
//
//   node scripts/photo-candidates.mjs "Liam Paro" "Jai Opetaia"
import * as cheerio from "cheerio";
import { wikiGet } from "./wiki-fetch.mjs";

const strip = (h) => (h ? cheerio.load(h).text().replace(/\s+/g, " ").trim() : "");
const api = (params) => `https://commons.wikimedia.org/w/api.php?format=json&formatversion=2&${new URLSearchParams(params)}`;

for (const name of process.argv.slice(2)) {
  console.log(`\n===== ${name}`);
  const titles = new Set();
  for (const q of [`"${name}"`, `${name} boxing`, `${name} boxer`]) {
    const t = await wikiGet(api({ action: "query", list: "search", srnamespace: "6", srlimit: "25", srsearch: q }), { maxAgeH: 24 });
    for (const h of t ? JSON.parse(t).query?.search ?? [] : []) if (/\.(jpe?g|png|webp|tiff?)$/i.test(h.title)) titles.add(h.title);
  }
  // the fighter's own Commons category, if there is one
  const cat = await wikiGet(api({ action: "query", list: "categorymembers", cmtitle: `Category:${name}`, cmtype: "file", cmlimit: "50" }), { maxAgeH: 24 });
  for (const m of cat ? JSON.parse(cat).query?.categorymembers ?? [] : []) titles.add(m.title);
  const last = name.split(" ").pop().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const list = [...titles].filter((t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().includes(last)).slice(0, 40);
  if (!list.length) {
    console.log("  (nothing)");
    continue;
  }
  for (let i = 0; i < list.length; i += 20) {
    const m = await wikiGet(
      api({ action: "query", prop: "imageinfo", iiprop: "size|extmetadata", titles: list.slice(i, i + 20).join("|") }),
      { maxAgeH: 24 },
    );
    for (const p of m ? JSON.parse(m).query?.pages ?? [] : []) {
      const ii = p.imageinfo?.[0];
      const em = ii?.extmetadata || {};
      console.log(`- ${p.title} | ${em.LicenseShortName?.value || "?"} | ${strip(em.Artist?.value).slice(0, 60)} | ${ii?.width}x${ii?.height}`);
      console.log(`    ${strip(em.ImageDescription?.value).slice(0, 160)}`);
      console.log(`    cats: ${(em.Categories?.value || "").slice(0, 200)}`);
    }
  }
}
