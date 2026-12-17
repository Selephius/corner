// Replaces small fighter photos with a larger version of the same Commons file (same licence and author).
// Photos that were cropped by hand (aspect ratio differs from the Commons original) are left alone and listed.
//
//   node scripts/upgrade-photos.mjs            # every fighter with a photo
//   node scripts/upgrade-photos.mjs slug ...   # only these
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { wikiGet } from "./wiki-fetch.mjs";

export const PHOTO_WIDTH = 1200;
const ROOT = process.cwd();
const OUT_JSON = path.join(ROOT, "src/data/wiki.json");
const ONLY = process.argv.slice(2);
const MONTH = 24 * 30;

const data = JSON.parse(fs.readFileSync(OUT_JSON, "utf8"));
const list = Object.values(data.fighters).filter(
  (f) => (ONLY.length ? ONLY.includes(f.slug) : true) && f.image?.file && fs.existsSync(path.join(ROOT, "public", f.image.src)),
);
const chunks = (a, n = 50) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

const meta = new Map();
for (const batch of chunks([...new Set(list.map((f) => `File:${f.image.file}`))])) {
  const url = `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ action: "query", format: "json", formatversion: "2", prop: "imageinfo", iiprop: "url|size", iiurlwidth: "1280" /* a standard Wikimedia thumbnail step */, titles: batch.join("|") })}`;
  const t = await wikiGet(url, { maxAgeH: MONTH });
  const q = t ? JSON.parse(t).query ?? {} : {};
  const back = new Map((q.normalized ?? []).map((r) => [r.to, r.from]));
  for (const p of q.pages ?? []) {
    const ii = !p.missing && p.imageinfo?.[0];
    if (!ii) continue;
    meta.set(p.title, ii);
    if (back.has(p.title)) meta.set(back.get(p.title), ii);
  }
}

// CI: stop after UPGRADE_MINUTES so the run can still build and commit what is done; the next run continues
const deadline = process.env.UPGRADE_MINUTES ? Date.now() + Number(process.env.UPGRADE_MINUTES) * 60e3 : Infinity;
let up = 0;
let stopped = false;
const cropped = [], same = [];
for (const f of list) {
  if (Date.now() > deadline) { stopped = true; break; }
  const file = path.join(ROOT, "public", f.image.src);
  const ii = meta.get(`File:${f.image.file}`);
  if (!ii) continue;
  const cur = await sharp(file).metadata();
  if (cur.width >= Math.min(PHOTO_WIDTH, ii.width) - 10) { same.push(f.slug); continue; }
  if (Math.abs(cur.width / cur.height - ii.width / ii.height) > 0.03) { cropped.push(f.slug); continue; }
  // the original file: big thumbnails are rendered on demand and hard rate-limited, originals are plain static files
  const src = (ii.size < 30e6 ? ii.url : ii.thumburl || ii.url).replace("://thumb.wikimedia.org/", "://upload.wikimedia.org/").split("?")[0];
  const bin = await wikiGet(src, { binary: true, maxAgeH: MONTH }).catch(() => null);
  if (!bin) continue;
  await sharp(bin).rotate().resize({ width: PHOTO_WIDTH, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toFile(file + ".tmp");
  fs.renameSync(file + ".tmp", file);
  up++;
  process.stdout.write(`  ↑ ${f.slug}  ${cur.width}px → ${Math.min(PHOTO_WIDTH, ii.width)}px\n`);
}
if (stopped) console.log("time budget reached: the next run continues with the rest");
console.log(`${up} photos upgraded; ${same.length} already as large as the source; hand-cropped, left alone: ${cropped.join(", ") || "none"}`);
