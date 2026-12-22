// Fills in photos for fighters that have none after the Wikipedia import.
// Many English articles only carry a non-free (fair-use) photo, which we never publish.
// Wikidata's "image" (P18) is always a free file on Wikimedia Commons, and the article
// itself may contain another free picture (PageImages' page_image_free).
// Everything is batched 50 at a time, so the whole run costs only ~15 API requests
// plus one download per photo found.
//
//   node scripts/fill-photos.mjs            # every fighter without a photo
//   node scripts/fill-photos.mjs slug ...   # only these
import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import { wikiGet } from "./wiki-fetch.mjs";
import { commonsPhoto } from "./commons-photo.mjs";

const ROOT = process.cwd();
const OUT_JSON = path.join(ROOT, "src/data/wiki.json");
const IMG_DIR = path.join(ROOT, "public/img/fighters");
const ONLY = process.argv.slice(2);
const MONTH = 24 * 30;

const data = JSON.parse(fs.readFileSync(OUT_JSON, "utf8"));
const missing = Object.values(data.fighters).filter(
  (f) => (ONLY.length ? ONLY.includes(f.slug) : true) && !(f.image?.src && fs.existsSync(path.join(ROOT, "public", f.image.src))),
);
console.log(`${missing.length} fighters without a photo`);
if (!missing.length) process.exit(0);

// CI: stop after FILL_MINUTES so the weekly run can still build and commit; whatever is found is saved, the next run continues
const deadline = process.env.FILL_MINUTES ? Date.now() + Number(process.env.FILL_MINUTES) * 60e3 : Infinity;
let timeUp = false;
const late = () => (Date.now() > deadline ? (timeUp || console.log("Time is up; saving what was found so far."), (timeUp = true)) : false);

const chunks = (a, n = 50) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
const api = (host, params) => `https://${host}/w/api.php?format=json&formatversion=2&${new URLSearchParams(params)}`;
const strip = (h) => (h ? cheerio.load(h).text().replace(/\s+/g, " ").trim() : "");
const FREE = (lic) => /(CC|Public domain|PD|GFDL)/i.test(lic) && !/non-free|fair use/i.test(lic);

// 1. Wikidata item and the article's free page image, by English Wikipedia title
const info = new Map(); // wiki title -> { qid, free }
for (const batch of chunks(missing)) {
  if (late()) break;
  const t = await wikiGet(
    api("en.wikipedia.org", { action: "query", prop: "pageprops", ppprop: "wikibase_item|page_image_free", redirects: "1", titles: batch.map((f) => f.wiki).join("|") }),
    { maxAgeH: MONTH },
  );
  const q = t ? JSON.parse(t).query ?? {} : {};
  const back = new Map();
  for (const r of [...(q.normalized ?? []), ...(q.redirects ?? [])]) back.set(r.to, back.get(r.from) ?? r.from);
  for (const p of q.pages ?? []) {
    const v = { qid: p.pageprops?.wikibase_item ?? null, free: p.pageprops?.page_image_free ?? null };
    info.set(p.title, v);
    if (back.has(p.title)) info.set(back.get(p.title), v);
  }
}

// 2. Wikidata image (P18), Commons category (P373) and the articles in other languages
const p18 = new Map(); // qid -> file
const p373 = new Map(); // qid -> Commons category
const sitelinks = new Map(); // qid -> { lang: title }
const qids = [...new Set([...info.values()].map((v) => v.qid).filter(Boolean))];
for (const batch of chunks(qids)) {
  if (late()) break;
  const t = await wikiGet(api("www.wikidata.org", { action: "wbgetentities", props: "claims|sitelinks", ids: batch.join("|") }), { maxAgeH: MONTH });
  for (const [id, e] of Object.entries(t ? JSON.parse(t).entities ?? {} : {})) {
    const file = e.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
    if (file) p18.set(id, file);
    const cat = e.claims?.P373?.[0]?.mainsnak?.datavalue?.value;
    if (cat) p373.set(id, cat);
    const links = {};
    for (const [site, l] of Object.entries(e.sitelinks ?? {})) {
      const m = site.match(/^([a-z]{2,3})wiki$/);
      if (m && m[1] !== "en") links[m[1]] = l.title;
    }
    sitelinks.set(id, links);
  }
}

// 2b. Free lead photos of the articles in other languages (many fighters have a free photo only there)
const LANGS = ["es", "de", "fr", "it", "pl", "pt", "ru", "uk", "ja", "ko", "th", "tl", "kk", "uz", "hu", "cs", "nl", "sv", "tr", "ro", "hy", "ka", "az"];
const foreign = new Map(); // qid -> [files]
for (const lang of LANGS) {
  if (late()) break;
  const pairs = [...sitelinks].filter(([q, l]) => l[lang] && !p18.has(q)).map(([q, l]) => [q, l[lang]]);
  for (const batch of chunks(pairs)) {
    if (late()) break;
    const t = await wikiGet(api(`${lang}.wikipedia.org`, { action: "query", prop: "pageprops", ppprop: "page_image_free", titles: batch.map(([, x]) => x).join("|") }), { maxAgeH: MONTH }).catch(() => null);
    const q = t ? JSON.parse(t).query ?? {} : {};
    const norm = new Map((q.normalized ?? []).map((r) => [r.to, r.from]));
    for (const pg of q.pages ?? []) {
      const file = pg.pageprops?.page_image_free;
      if (!file) continue;
      const title = norm.get(pg.title) ?? pg.title;
      for (const [qid, x] of batch) if (x === title || x === pg.title) foreign.set(qid, [...(foreign.get(qid) ?? []), file]);
    }
  }
}

// candidates: Wikidata image first (a chosen portrait), then the article's free image
const want = new Map(); // slug -> [files]
for (const f of missing) {
  if (late()) break;
  const v = info.get(f.wiki);
  const files = [v?.qid && p18.get(v.qid), v?.free, ...((v?.qid && foreign.get(v.qid)) || [])].filter(Boolean).map((x) => x.replace(/_/g, " "));
  if (files.length) want.set(f.slug, [...new Set(files)]);
}

// 3. Licence and download URL from Commons
const meta = new Map(); // "File:x" -> imageinfo
const titles = [...new Set([...want.values()].flat().map((x) => `File:${x}`))];
for (const batch of chunks(titles)) {
  if (late()) break;
  const t = await wikiGet(
    api("commons.wikimedia.org", { action: "query", prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "480", titles: batch.join("|") }),
    { maxAgeH: MONTH },
  );
  const q = t ? JSON.parse(t).query ?? {} : {};
  const back = new Map((q.normalized ?? []).map((r) => [r.to, r.from]));
  for (const p of q.pages ?? []) {
    const ii = !p.missing && p.imageinfo?.[0];
    if (!ii) continue;
    meta.set(p.title, ii);
    if (back.has(p.title)) meta.set(back.get(p.title), ii);
  }
}

// 4. Download the first free candidate per fighter
let found = 0;
for (const f of missing) {
  if (late()) break;
  for (const file of want.get(f.slug) ?? []) {
    const ii = meta.get(`File:${file}`);
    const em = ii?.extmetadata ?? {};
    const lic = em.LicenseShortName?.value || "";
    if (!ii || !FREE(lic) || !/\.(jpe?g|png|webp|tiff?)$/i.test(file)) continue;
    const url = (ii.thumburl || ii.url).replace("://thumb.wikimedia.org/", "://upload.wikimedia.org/").split("?")[0];
    const bin = await wikiGet(url, { binary: true, maxAgeH: MONTH }).catch(() => null);
    if (!bin) continue;
    fs.mkdirSync(IMG_DIR, { recursive: true });
    fs.writeFileSync(path.join(IMG_DIR, `${f.slug}.jpg`), bin);
    data.fighters[f.slug].image = {
      src: `/img/fighters/${f.slug}.jpg`,
      file,
      author: strip(em.Artist?.value).slice(0, 120) || "Unknown",
      license: lic,
      licenseUrl: em.LicenseUrl?.value || null,
      sourceUrl: ii.descriptionurl,
    };
    found++;
    console.log(`  ✓ ${f.slug} ← ${file} (${lic})`);
    break;
  }
}

// 4b. Still nothing: the fighter's own category on Commons (Wikidata P373); take a photo whose name has the surname
for (const f of missing) {
  if (late()) break;
  if (data.fighters[f.slug].image) continue;
  const cat = p373.get(info.get(f.wiki)?.qid);
  if (!cat) continue;
  const last = f.name.replace(/\s*\(.*?\)/g, "").replace(/\b(Jr|Sr|II|III)\.?$/i, "").trim().split(/\s+/).at(-1).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const t = await wikiGet(api("commons.wikimedia.org", { action: "query", generator: "categorymembers", gcmtitle: `Category:${cat}`, gcmtype: "file", gcmlimit: "30", prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "480" }), { maxAgeH: MONTH }).catch(() => null);
  const pages = (t ? JSON.parse(t).query?.pages ?? [] : [])
    .filter((p) => /\.(jpe?g|png|webp)$/i.test(p.title) && p.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().includes(last))
    .filter((p) => !/(poster|logo|signature|autograph|stamp|card)/i.test(p.title))
    .sort((a, b) => Number(/,| vs\.? | and | & /i.test(a.title)) - Number(/,| vs\.? | and | & /i.test(b.title)));
  for (const p of pages) {
    const ii = p.imageinfo?.[0];
    const em = ii?.extmetadata ?? {};
    const lic = em.LicenseShortName?.value || "";
    if (!ii || !FREE(lic)) continue;
    const url = (ii.thumburl || ii.url).replace("://thumb.wikimedia.org/", "://upload.wikimedia.org/").split("?")[0];
    const bin = await wikiGet(url, { binary: true, maxAgeH: MONTH }).catch(() => null);
    if (!bin) continue;
    fs.writeFileSync(path.join(IMG_DIR, `${f.slug}.jpg`), bin);
    const file = p.title.replace(/^File:/, "");
    data.fighters[f.slug].image = { src: `/img/fighters/${f.slug}.jpg`, file, author: strip(em.Artist?.value).slice(0, 120) || "Unknown", license: lic, licenseUrl: em.LicenseUrl?.value || null, sourceUrl: ii.descriptionurl };
    found++;
    console.log(`  ✓ ${f.slug} ← ${file} (${lic}, Commons category)`);
    break;
  }
}

// 5. Still nothing: search Commons by name (strict: name in the file name, boxing context, free licence)
let searched = 0;
for (const f of missing) {
  if (late()) break;
  if (data.fighters[f.slug].image) continue;
  const img = await commonsPhoto(f.name, f.slug).catch((e) => (console.log(`  (commons skipped for ${f.slug}: ${e.message.slice(0, 60)})`), null));
  if (img) {
    data.fighters[f.slug].image = img;
    found++;
    searched++;
    console.log(`  ✓ ${f.slug} ← ${img.file} (${img.license}, Commons search)`);
  }
}
console.log(`Commons search found ${searched} more`);

fs.writeFileSync(OUT_JSON, JSON.stringify(data, null, 1) + "\n");
console.log(`${found} photos added, ${missing.length - found} fighters still without a free photo`);
