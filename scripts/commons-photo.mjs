// Commons search for a fighter photo, shared by the importer and fill-photos.mjs.
import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import { wikiGet } from "./wiki-fetch.mjs";

const IMG_DIR = path.join(process.cwd(), "public/img/fighters");
const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const FREE = (lic) => /(CC|Public domain|PD|GFDL)/i.test(lic) && !/non-free|fair use/i.test(lic);
const stripHtml = (h) => (h ? cheerio.load(h).text().replace(/\s+/g, " ").trim() : "");

export async function saveCommonsImage(ii, file, slug, dir = IMG_DIR) {
  const em = ii.extmetadata || {};
  const imgUrl = (ii.thumburl || ii.url).replace("://thumb.wikimedia.org/", "://upload.wikimedia.org/").split("?")[0];
  const bin = await wikiGet(imgUrl, { binary: true, maxAgeH: 24 * 30 });
  if (!bin) return null;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${slug}.jpg`), bin);
  return {
    src: `/img/fighters/${slug}.jpg`,
    file,
    author: stripHtml(em.Artist?.value).slice(0, 120) || "Unknown",
    license: em.LicenseShortName?.value || "",
    licenseUrl: em.LicenseUrl?.value || null,
    sourceUrl: ii.descriptionurl,
  };
}

/**
 * Fallback when the article's lead image is missing or not free: search Wikimedia Commons.
 * A file is accepted only if its name contains the fighter's first and last name, it is freely
 * licensed, and its title, description or categories mention boxing (avoids namesakes).
 */
export async function commonsPhoto(name, slug) {
  const parts = fold(name.replace(/\(.*?\)/g, "")).split(/\s+/).filter((w) => w.length > 1 && !/^(jr|sr|ii|iii)\.?$/.test(w));
  if (parts.length < 2) return null;
  const q = encodeURIComponent(`"${name.replace(/\s*\(.*?\)/g, "")}"`);
  const res = await wikiGet(`https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&list=search&srnamespace=6&srlimit=20&srsearch=${q}`, { maxAgeH: 24 * 30 });
  const hits = res ? JSON.parse(res).query?.search ?? [] : [];
  const first = parts[0];
  const last = parts[parts.length - 1];
  const cands = hits
    .map((h) => h.title)
    .filter((t) => /\.(jpe?g|png|webp)$/i.test(t))
    .filter((t) => fold(t).includes(first) && fold(t).includes(last))
    .filter((t) => !/(painting|gemälde|gemalde|drawing|logo|signature|autograph|poster|flag|map|coat of arms|stamp)/i.test(fold(t)))
    .map((t) => ({ t, score: (/(,| vs\.? | and | & | with | und )/i.test(t) ? 0 : 2) + (/(crop|portrait|headshot)/i.test(t) ? 1 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
  if (!cands.length) return null;
  const titles = cands.map((c) => encodeURIComponent(c.t)).join("|");
  const meta = await wikiGet(
    `https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=500&titles=${titles}`,
    { maxAgeH: 24 * 30 },
  );
  const pages = meta ? JSON.parse(meta).query?.pages ?? [] : [];
  for (const c of cands) {
    const pg = pages.find((p) => p.title === c.t);
    const ii = pg?.imageinfo?.[0];
    if (!ii) continue;
    const em = ii.extmetadata || {};
    if (!FREE(em.LicenseShortName?.value || "")) continue;
    const context = `${c.t} ${stripHtml(em.ImageDescription?.value)} ${em.Categories?.value || ""}`;
    // whole words only ("ring" must not match "during"); skip obvious namesakes
    if (
      !/\b(box(er|ers|ing|eo|eur|kampf)?|boxe|boks(er|ör)?|pugil\w*|bout|weigh-?ins?|knockout|ring ?walk|fight(s|er|ers|ing)?|champion(ship)?s?)\b/i.test(context) &&
      !/бокс|拳|ボクシング|복싱/i.test(context)
    )
      continue;
    if (/\b(navy|army|air force|marine corps|comic-?con|actor|actress|singer|politician|senator|footballer)\b/i.test(context)) continue;
    return saveCommonsImage(ii, c.t.replace(/^File:/, ""), slug);
  }
  return null;
}

