// Finds freely licensed (CC BY, CC BY-SA, CC0, public domain) photo candidates for fighters without a photo,
// using the Openverse catalogue (https://openverse.org, Flickr + Wikimedia + more). Nothing is published
// automatically: candidates are written to a folder and a person picks the right ones, because a name match in
// a photo title is no proof that the right person is in the picture.
//
//   node scripts/openverse-photos.mjs find [limit] [outDir]   # candidates + 400 px previews → outDir/candidates.json
//   node scripts/openverse-photos.mjs apply picks.json        # picks.json: { "<slug>": "<openverse id>" }
//
// A photo is only a candidate if the fighter's first and last name both appear in its title, tags, creator or
// caption. Author, licence and source page are stored with the photo and shown on the fighter's profile.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const WIKI_JSON = path.join(ROOT, "src/data/wiki.json");
const IMG_DIR = path.join(ROOT, "public/img/fighters");
const API = "https://api.openverse.org/v1/images/";
const UA = "CORNER-boxing-ratings-build/0.1 (static-site photo search; low volume)";
const LICENSES = "by,by-sa,cc0,pdm";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const SKIP = /^(jr|sr|ii|iii)$/;

async function getJson(url, attempts = 5) {
  for (let i = 0; i < attempts; i++) {
    const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(30000) }).catch(() => null);
    if (res?.ok) return res.json();
    if (res && res.status !== 429 && res.status < 500) return null;
    await sleep(5000 * (i + 1));
  }
  return null;
}
async function getBin(url, attempts = 4) {
  for (let i = 0; i < attempts; i++) {
    const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(60000) }).catch(() => null);
    if (res?.ok) return Buffer.from(await res.arrayBuffer());
    if (res && res.status !== 429 && res.status < 500) return null;
    await sleep(8000 * (i + 1));
  }
  return null;
}

const mode = process.argv[2];
const data = JSON.parse(fs.readFileSync(WIKI_JSON, "utf8"));

if (mode === "find") {
  const limit = Number(process.argv[3] || 80);
  const outDir = process.argv[4] || path.join(ROOT, ".photo-candidates");
  fs.mkdirSync(outDir, { recursive: true });
  const targets = Object.values(data.fighters)
    .filter((f) => !(f.image?.src && fs.existsSync(path.join(ROOT, "public", f.image.src))))
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, limit);
  const out = {};
  for (const f of targets) {
    const name = f.name.replace(/\s*\(.*?\)/g, "");
    const parts = fold(name).split(" ").filter((w) => w.length > 1 && !SKIP.test(w));
    if (parts.length < 2) continue;
    const q = new URLSearchParams({ q: name, license: LICENSES, page_size: "20", mature: "false" });
    const json = await getJson(`${API}?${q}`);
    await sleep(1200);
    const cands = (json?.results ?? [])
      .filter((r) => {
        const text = fold([r.title, r.creator, (r.tags ?? []).map((t) => t.name).join(" ")].join(" "));
        return parts.every((p) => text.includes(p));
      })
      .filter((r) => Math.min(r.width ?? 0, r.height ?? 0) >= 350)
      .filter((r) => !/\b(poster|logo|signature|stamp|card|screenshot)\b/i.test(r.title ?? ""))
      .slice(0, 4);
    if (!cands.length) {
      console.log(`  – ${f.slug}`);
      continue;
    }
    out[f.slug] = [];
    for (const [i, r] of cands.entries()) {
      const prev = await getBin(`${API}${r.id}/thumb/`);
      await sleep(600);
      if (prev) fs.writeFileSync(path.join(outDir, `${f.slug}-${i + 1}.jpg`), await sharp(prev).resize({ width: 400 }).jpeg({ quality: 70 }).toBuffer());
      out[f.slug].push({
        n: i + 1,
        id: r.id,
        title: r.title,
        creator: r.creator,
        license: r.license,
        version: r.license_version,
        licenseUrl: r.license_url,
        source: r.source,
        landing: r.foreign_landing_url,
        url: r.url,
        size: `${r.width}x${r.height}`,
        tags: (r.tags ?? []).slice(0, 8).map((t) => t.name),
      });
    }
    console.log(`  ✓ ${f.slug}: ${cands.length} candidate(s)`);
  }
  fs.writeFileSync(path.join(outDir, "candidates.json"), JSON.stringify(out, null, 1));
  console.log(`${Object.keys(out).length} of ${targets.length} fighters have candidates`);
} else if (mode === "apply") {
  const picks = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
  const candFile = process.argv[4] || path.join(ROOT, ".photo-candidates/candidates.json");
  const cands = JSON.parse(fs.readFileSync(candFile, "utf8"));
  let n = 0;
  for (const [slug, id] of Object.entries(picks)) {
    const c = (cands[slug] ?? []).find((x) => x.id === id);
    if (!c || !data.fighters[slug]) { console.log(`  ! ${slug}: unknown pick`); continue; }
    const bin = await getBin(c.url);
    if (!bin) { console.log(`  ! ${slug}: download failed`); continue; }
    fs.mkdirSync(IMG_DIR, { recursive: true });
    await sharp(bin).rotate().resize({ width: 1200, withoutEnlargement: true }).flatten({ background: "#ffffff" }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(IMG_DIR, `${slug}.jpg`));
    const ver = c.version ? ` ${c.version}` : "";
    data.fighters[slug].image = {
      src: `/img/fighters/${slug}.jpg`,
      file: c.title || slug,
      author: (c.creator || "Unknown").slice(0, 120),
      license: c.license === "cc0" ? "CC0" : c.license === "pdm" ? "Public domain" : `CC ${c.license.toUpperCase()}${ver}`,
      licenseUrl: c.licenseUrl || null,
      sourceUrl: c.landing,
    };
    n++;
    console.log(`  ✓ ${slug} ← ${c.source}: ${c.title} (${data.fighters[slug].image.license})`);
  }
  fs.writeFileSync(WIKI_JSON, JSON.stringify(data, null, 1) + "\n");
  console.log(`${n} photos added`);
} else {
  console.log("usage: openverse-photos.mjs find [limit] [outDir] | apply picks.json [candidates.json]");
  process.exit(1);
}
