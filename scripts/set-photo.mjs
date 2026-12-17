// Sets a chosen Wikimedia Commons file as a fighter's photo (picked by hand, e.g. from
// photo-candidates.mjs or an approved fan suggestion). Free licences only; author and licence are stored.
//
//   node scripts/set-photo.mjs "slug=File:Name.jpg" ...            # saves photo + credit into wiki.json
//   node scripts/set-photo.mjs --preview "slug=File:Name.jpg" ...  # only downloads to photo-preview/ for a look
import fs from "node:fs";
import path from "node:path";
import { wikiGet } from "./wiki-fetch.mjs";
import { saveCommonsImage } from "./commons-photo.mjs";

const args = process.argv.slice(2);
const preview = args.includes("--preview");
const pairs = args.filter((a) => a !== "--preview").map((a) => a.split(/=(.*)/s).map((s) => s.trim()));
const OUT_JSON = path.join(process.cwd(), "src/data/wiki.json");
const data = JSON.parse(fs.readFileSync(OUT_JSON, "utf8"));
const FREE = (lic) => /(CC|Public domain|PD|GFDL)/i.test(lic) && !/non-free|fair use|NC|ND/i.test(lic);

let failed = 0;
for (const [slug, raw] of pairs) {
  const title = raw.startsWith("File:") ? raw : `File:${raw}`;
  if (!preview && !data.fighters[slug]) {
    console.log(`✗ ${slug}: no such fighter`);
    failed++;
    continue;
  }
  const meta = await wikiGet(
    `https://commons.wikimedia.org/w/api.php?format=json&formatversion=2&action=query&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=${Number(process.env.PHOTO_WIDTH) || 1200}&titles=${encodeURIComponent(title)}`,
    { maxAgeH: 1 },
  );
  const ii = meta ? JSON.parse(meta).query?.pages?.[0]?.imageinfo?.[0] : null;
  const lic = ii?.extmetadata?.LicenseShortName?.value || "";
  if (!ii || !FREE(lic)) {
    console.log(`✗ ${slug}: ${title} ${ii ? `not free (${lic})` : "not found"}`);
    failed++;
    continue;
  }
  const dir = preview ? path.join(process.cwd(), "photo-preview") : undefined;
  const img = await saveCommonsImage(ii, title.replace(/^File:/, ""), slug, dir);
  if (!img) {
    console.log(`✗ ${slug}: download failed`);
    failed++;
    continue;
  }
  console.log(`✓ ${slug}: ${img.file} | ${img.license} | ${img.author}`);
  console.log(`    ${(ii.extmetadata?.ImageDescription?.value || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").slice(0, 200)}`);
  if (preview) fs.writeFileSync(path.join(dir, `${slug}.json`), JSON.stringify(img, null, 2));
  else data.fighters[slug].image = img;
}
if (!preview) fs.writeFileSync(OUT_JSON, JSON.stringify(data, null, 1) + "\n");
if (failed) process.exitCode = 1;
