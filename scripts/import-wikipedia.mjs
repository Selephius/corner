#!/usr/bin/env node
// Imports fighter data from English Wikipedia into src/data/wiki.json and
// public/img/fighters/. Run with: npm run import:wiki
//
// For every fighter on the roster (src/data/seed.ts + every current WBA/WBC/IBF/WBO
// champion listed on Wikipedia) it collects:
//   • the lead section of the article (shown as the fighter's story),
//   • infobox data (date of birth, height, reach, stance, nationality),
//   • the full "Professional boxing record" table,
//   • the article's lead photo, only if it is freely licensed on Wikimedia Commons,
//     together with its author and licence for attribution.
// Text from Wikipedia is CC BY-SA 4.0; the site credits it on every page that uses it.

import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import { restHtml, restSummary, wikiGet } from "./wiki-fetch.mjs";
import { commonsPhoto } from "./commons-photo.mjs";
import { FIGHTERS } from "../src/data/seed.ts";
import { LEGENDS } from "../src/data/legends.ts";
import { EXTRAS, TOP25 } from "../src/data/extras.ts";
import REGIONAL_JSON from "../src/data/regional.json" with { type: "json" };

const ROOT = process.cwd();
const OUT_JSON = path.join(ROOT, "src/data/wiki.json");
const IMG_DIR = path.join(ROOT, "public/img/fighters");
const ORGS = ["WBA", "WBC", "IBF", "WBO"];
const ONLY = process.argv.slice(2).filter((a) => !a.startsWith("--")); // optional: limit to given slugs while testing
// --notable: look through every tracked fighter's opponents and add the notable ones (see discoverNotable below).
// Runs until NOTABLE_MINUTES are up and remembers what it checked, so the next run carries on.
const DISCOVER = process.argv.includes("--notable");
const NOTABLE_JSON = path.join(ROOT, "src/data/notable.json");
const NOTABLE_VIEWS = 1500; // average monthly pageviews that count as "well known"

// ───────────────────────────────────────── helpers
const clean = (s) => s.replace(/\[[^\]]*\]/g, "").replace(/\s+/g, " ").trim();
const fold = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const ascii = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const slugify = (s) => fold(s).replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// "Boxing career of Muhammad Ali" is the same fighter as "Muhammad Ali"
const careerless = (t) => (t || "").replace(/^Boxing career of /, "");
const titleFromHref = (href) => decodeURIComponent(href.replace(/^\.\//, "").replace(/^\/wiki\//, "").split("#")[0]).replace(/_/g, " ");

const DIVISIONS = [
  ["minimumweight", /^(minimum|mini|straw)weight/i],
  ["light-flyweight", /^(light flyweight|junior flyweight)/i],
  ["flyweight", /^flyweight/i],
  ["super-flyweight", /^(super flyweight|junior bantamweight)/i],
  ["bantamweight", /^bantamweight/i],
  ["super-bantamweight", /^(super bantamweight|junior featherweight)/i],
  ["featherweight", /^featherweight/i],
  ["super-featherweight", /^(super featherweight|junior lightweight)/i],
  ["lightweight", /^lightweight/i],
  ["super-lightweight", /^(super lightweight|light welterweight|junior welterweight)/i],
  ["welterweight", /^welterweight/i],
  ["super-welterweight", /^(super welterweight|light middleweight|junior middleweight)/i],
  ["middleweight", /^middleweight/i],
  ["super-middleweight", /^super middleweight/i],
  ["light-heavyweight", /^light heavyweight/i],
  ["cruiserweight", /^(cruiserweight|junior heavyweight)/i],
  ["heavyweight", /^heavyweight/i],
];
const divisionFromHeading = (h) => DIVISIONS.find(([, re]) => re.test(h.trim()))?.[0] ?? null;
const divisionInText = (t) => {
  const s = t.toLowerCase().replace(/-/g, " "); // notes write "light-heavyweight" as well as "light heavyweight"
  // longest names first so "light heavyweight" wins over "heavyweight"
  const names = [
    ["light heavyweight", "light-heavyweight"], ["super middleweight", "super-middleweight"], ["super welterweight", "super-welterweight"],
    ["light middleweight", "super-welterweight"], ["junior middleweight", "super-welterweight"], ["super lightweight", "super-lightweight"],
    ["light welterweight", "super-lightweight"], ["junior welterweight", "super-lightweight"], ["super featherweight", "super-featherweight"],
    ["junior lightweight", "super-featherweight"], ["super bantamweight", "super-bantamweight"], ["junior featherweight", "super-bantamweight"],
    ["super flyweight", "super-flyweight"], ["junior bantamweight", "super-flyweight"], ["light flyweight", "light-flyweight"],
    ["junior flyweight", "light-flyweight"], ["minimumweight", "minimumweight"], ["strawweight", "minimumweight"], ["cruiserweight", "cruiserweight"],
    ["heavyweight", "heavyweight"], ["middleweight", "middleweight"], ["welterweight", "welterweight"], ["lightweight", "lightweight"],
    ["featherweight", "featherweight"], ["bantamweight", "bantamweight"], ["flyweight", "flyweight"],
  ];
  return names.find(([n]) => s.includes(n))?.[1] ?? null;
};

// country name → ISO alpha-2, built from Intl plus the names boxing tables use
const FLAGS = new Set(fs.readdirSync(path.join(process.cwd(), "node_modules/country-flag-icons/3x2")).map((f) => f.replace(".svg", "")));
const COUNTRY = (() => {
  const dn = new Intl.DisplayNames(["en"], { type: "region" });
  const m = new Map();
  for (let a = 65; a <= 90; a++)
    for (let b = 65; b <= 90; b++) {
      const code = String.fromCharCode(a, b);
      try {
        const n = dn.of(code);
        // Intl names withdrawn codes after their successor (DD → "Germany", CS → "Serbia", VD → "Vietnam"):
        // only codes that still have a flag count, and the first one wins (GB before UK)
        if (n && n !== code && FLAGS.has(code) && !m.has(fold(n))) m.set(fold(n), code);
      } catch {}
    }
  const extra = {
    us: "US", usa: "US", "u.s.": "US", "united states of america": "US", england: "GB", scotland: "GB", wales: "GB",
    "northern ireland": "GB", uk: "GB", "great britain": "GB", russia: "RU", "south korea": "KR", "north korea": "KP",
    "czech republic": "CZ", czechia: "CZ", "the netherlands": "NL", "ivory coast": "CI", "democratic republic of the congo": "CD",
    "dr congo": "CD", "republic of the congo": "CG", turkey: "TR", "türkiye": "TR", "puerto rico": "PR", "hong kong": "HK",
    macau: "MO", "soviet union": "RU", ussr: "RU", yugoslavia: "RS", "kingdom of saudi arabia": "SA", uae: "AE", "bosnia and herzegovina": "BA",
  };
  for (const [k, v] of Object.entries(extra)) m.set(fold(k), v);
  return m;
})();
const countryCode = (text) => {
  if (!text) return null;
  const parts = clean(text).split(",").map((p) => fold(p.trim())).reverse();
  for (const p of parts) if (COUNTRY.has(p)) return COUNTRY.get(p);
  return null;
};

// infobox "Nationality" is usually a demonym
const DEMONYM = {
  american: "US", british: "GB", english: "GB", scottish: "GB", welsh: "GB", irish: "IE", ukrainian: "UA", russian: "RU",
  mexican: "MX", japanese: "JP", filipino: "PH", chinese: "CN", kazakh: "KZ", kazakhstani: "KZ", uzbek: "UZ", uzbekistani: "UZ",
  australian: "AU", "new zealander": "NZ", german: "DE", french: "FR", cuban: "CU", "puerto rican": "PR", dominican: "DO",
  canadian: "CA", argentine: "AR", argentinian: "AR", venezuelan: "VE", colombian: "CO", nicaraguan: "NI", panamanian: "PA",
  thai: "TH", "south korean": "KR", korean: "KR", polish: "PL", czech: "CZ", slovak: "SK", croatian: "HR", serbian: "RS",
  armenian: "AM", georgian: "GE", belarusian: "BY", latvian: "LV", lithuanian: "LT", italian: "IT", spanish: "ES",
  belgian: "BE", dutch: "NL", swedish: "SE", danish: "DK", norwegian: "NO", finnish: "FI", ghanaian: "GH", nigerian: "NG",
  "south african": "ZA", namibian: "NA", congolese: "CD", cameroonian: "CM", tunisian: "TN", moroccan: "MA", egyptian: "EG",
  turkish: "TR", azerbaijani: "AZ", tajik: "TJ", kyrgyz: "KG", mongolian: "MN", indonesian: "ID", indian: "IN",
  brazilian: "BR", chilean: "CL", peruvian: "PE", ecuadorian: "EC", "costa rican": "CR", jamaican: "JM", haitian: "HT",
  bahamian: "BS", trinidadian: "TT", samoan: "WS", tongan: "TO", fijian: "FJ", hungarian: "HU", romanian: "RO",
  bulgarian: "BG", moldovan: "MD", bosnian: "BA", albanian: "AL", greek: "GR", portuguese: "PT", austrian: "AT", swiss: "CH",
};
const nationalityCode = (text) => {
  if (!text) return null;
  const first = fold(clean(text).split(/[,;/]| and /)[0].trim());
  return DEMONYM[first] ?? countryCode(text);
};

function parseDate(s) {
  const t = clean(s).replace(/\(.*?\)/g, "").trim();
  const d = new Date(`${t} UTC`);
  return isNaN(d) ? null : d.toISOString().slice(0, 10);
}

/** Expand a table into a grid, honouring rowspan/colspan. */
function grid($, table) {
  const rows = [];
  const carry = [];
  $(table)
    .find("tr")
    .each((ri, tr) => {
      const row = [];
      let col = 0;
      const cells = $(tr).children("th,td").toArray();
      let ci = 0;
      while (ci < cells.length || carry[col]) {
        if (carry[col] && carry[col].left > 0) {
          row[col] = carry[col].cell;
          carry[col].left--;
          col++;
          continue;
        }
        if (ci >= cells.length) break;
        const c = cells[ci++];
        const rs = Number($(c).attr("rowspan") || 1);
        const cs = Number($(c).attr("colspan") || 1);
        for (let k = 0; k < cs; k++) {
          row[col] = c;
          if (rs > 1) carry[col] = { cell: c, left: rs - 1 };
          col++;
        }
      }
      rows.push(row);
    });
  return rows;
}

// ───────────────────────────────────────── champions
/** Articles whose infobox has no usable nationality / birthplace. */
const COUNTRY_OVERRIDE = { "christian-medina": "MX" };
// spelling the fighter uses himself, where Wikipedia differs (his official profiles write "Dekýš")
const NAME_OVERRIDE = { "lukas-dekys": "Lukáš Dekýš" };

const SECONDARY = /(interim|regular)\s*champion/i; // no \b: Wikipedia glues it to the name ("RussellInterim champion")

async function champions() {
  const html = await restHtml("List of current world boxing champions");
  const $ = cheerio.load(html);
  const out = []; // { org, division, title, name }
  $("table.wikitable").each((_, t) => {
    const heading = $(t).closest("section").children("h2,h3,h4").first().text();
    const division = divisionFromHeading(heading);
    if (!division) return;
    const g = grid($, t);
    const head = g[0].map((c) => clean($(c).text()));
    for (const row of g.slice(1)) {
      row.forEach((c, i) => {
        const org = head[i];
        if (!ORGS.includes(org) || !c) return;
        const a = $(c).find('a[rel="mw:WikiLink"]').first();
        if (!a.length || a.hasClass("new") || /redlink/.test(a.attr("href") || "")) return; // no article yet
        // interim / WBA "regular" titles are not the full belt: keep the fighter in the roster, but no belt
        const secondary = SECONDARY.test($(c).text());
        out.push({ org, division, title: titleFromHref(a.attr("href")), name: clean(a.text()), secondary });
      });
    }
  });
  return out;
}

async function femaleChampions() {
  const html = await restHtml("List of current female world boxing champions");
  if (!html) return [];
  const $ = cheerio.load(html);
  const out = []; // { org, division: "women-<slug>", title, secondary }
  $("table.wikitable").each((_, t) => {
    const heading = $(t).closest("section").children("h2,h3,h4").first().text();
    const div = divisionFromHeading(heading);
    const g = grid($, t);
    const head = g[0].map((c) => clean($(c).text()));
    for (const row of g.slice(1))
      row.forEach((c, i) => {
        const org = head[i];
        if (!ORGS.includes(org) || !c) return;
        const a = $(c).find('a[rel="mw:WikiLink"]').first();
        if (!a.length || a.hasClass("new") || /redlink/.test(a.attr("href") || "")) return; // no article yet
        out.push({ org, division: div ? `women-${div}` : "women", title: titleFromHref(a.attr("href")), secondary: SECONDARY.test($(c).text()) });
      });
  });
  return out;
}

// ───────────────────────────────────────── fighter article
function findRecordTable($) {
  const isRecord = (t) => {
    const h = clean($(t).find("tr").slice(0, 3).text());
    return /Result/.test(h) && /Opponent/.test(h) && /Date/.test(h);
  };
  // Prefer the table inside the "Professional boxing record" section.
  const heading = $("h2,h3")
    .filter((_, h) => /^professional (boxing )?record/i.test(clean($(h).text())))
    .first();
  if (heading.length) {
    const t = heading.closest("section").find("table.wikitable").filter((_, t) => isRecord(t)).first();
    if (t.length) return t;
  }
  // Fallback: first record-like table not in an amateur / WSB section.
  return $("table.wikitable")
    .filter((_, t) => isRecord(t) && !/amateur|world series|kickbox|mma|mixed martial/i.test($(t).closest("section").children("h2,h3").first().text()))
    .first();
}

function parseInfobox($) {
  const box = $("table.infobox").first();
  const info = {};
  box.find("tr").each((_, tr) => {
    const k = clean($(tr).children("th").first().text()).toLowerCase();
    const td = $(tr).children("td").first();
    if (!k || !td.length) return;
    const v = clean(td.text());
    if (k === "born") {
      info.dob = td.find(".bday").first().text() || null;
      info.birthPlace = clean(td.find(".birthplace").text()) || v;
    } else if (k === "height") {
      const cm = v.match(/(\d{3})\s*cm/);
      const m = v.match(/(\d\.\d{2})\s*m\b/);
      info.heightCm = cm ? +cm[1] : m ? Math.round(+m[1] * 100) : null;
    } else if (k === "reach") {
      const cm = v.match(/(\d{3})\s*cm/);
      const inch = v.match(/(\d{2}(?:\.\d)?)\s*in/);
      info.reachCm = cm ? +cm[1] : inch ? Math.round(+inch[1] * 2.54) : null;
    } else if (k === "stance") {
      info.stance = /south/i.test(v) ? "Southpaw" : /switch/i.test(v) ? "Switch" : /orth/i.test(v) ? "Orthodox" : null;
    } else if (k === "nationality") {
      info.nationality = v;
    } else if (["total fights", "wins", "losses", "draws", "no contests"].includes(k)) {
      const n = parseInt(v.replace(/[^0-9]/g, ""), 10);
      if (!Number.isNaN(n)) (info.boxRecord ??= {})[k.replace(" ", "_")] = n;
    } else if (k === "nickname(s)" || k === "nickname") {
      info.nickname = clean(td.find("li").first().text() || v).replace(/^"|"$/g, "");
    }
  });
  return info;
}

function parseLead($) {
  const sec = $('section[data-mw-section-id="0"]');
  const out = [];
  sec.children("p").each((_, p) => {
    const q = $(p).clone();
    q.find("sup, .mw-ref, style, .noprint").remove();
    const t = clean(q.text());
    if (t.length > 40) out.push(t);
  });
  return out;
}

function parseRecord($, table) {
  const all = grid($, table);
  const hi = all.findIndex((r) => r.some((c) => c && /opponent/i.test($(c).text())));
  const g = all.slice(Math.max(0, hi));
  const head = g[0].map((c) => (c ? clean($(c).text()).toLowerCase() : ""));
  const col = (name) => head.findIndex((h) => h.startsWith(name));
  const C = { no: col("no"), result: col("result"), opp: col("opponent"), type: col("type"), round: col("round"), date: col("date"), loc: col("location"), notes: col("notes") };
  const bouts = [];
  for (const row of g.slice(1)) {
    const txt = (i) => (i >= 0 && row[i] ? clean($(row[i]).text()) : "");
    const res = txt(C.result);
    if (!/^(win|loss|draw|nc|no contest)/i.test(res)) continue;
    const date = parseDate(txt(C.date));
    if (!date) continue;
    const oppCell = C.opp >= 0 ? row[C.opp] : null;
    const link = oppCell ? $(oppCell).find('a[rel="mw:WikiLink"]').first() : null;
    const rt = txt(C.round);
    const rm = rt.match(/^(\d+)\s*\((\d+)\)/);
    const r1 = rt.match(/^(\d+)/);
    const notes = txt(C.notes);
    bouts.push({
      no: Number(txt(C.no)) || null,
      result: /^win/i.test(res) ? "W" : /^loss/i.test(res) ? "L" : /^draw/i.test(res) ? "D" : "NC",
      opponent: txt(C.opp),
      opponentWiki: link && link.length && !link.hasClass("new") ? titleFromHref(link.attr("href")) : null,
      type: txt(C.type).toUpperCase(),
      round: rm ? +rm[1] : r1 ? +r1[1] : null,
      rounds: rm ? +rm[2] : r1 ? +r1[1] : null,
      time: (rt.split(",")[1] || "").trim() || null,
      date,
      location: txt(C.loc),
      country: countryCode(txt(C.loc)),
      notes: notes || null,
      division: notes ? divisionInText(notes) : null,
    });
  }
  return bouts;
}

/**
 * Photo for a fighter, cheapest source first:
 *  1. last run's photo when the article still shows the same file
 *  2. the article's lead image, if it is free (on Commons)
 *  3. last run's photo found by a fallback below
 *  4. a Commons search by name (champions and legends only: it costs several requests)
 * Fighters still without a photo are filled in bulk by scripts/fill-photos.mjs (Wikidata image).
 */
async function pickImage(slug, summary, title, prevImg, contender) {
  const have = prevImg?.src && fs.existsSync(path.join(ROOT, "public", prevImg.src)) ? prevImg : null;
  const lead = leadFile(summary);
  if (have && (!lead || lead === have.file)) return have;
  const soft = (what) => (e) => (console.log(`(${what} skipped: ${e.message.slice(0, 60)})`), null);
  return (
    (await photo(summary, slug).catch(soft("photo"))) ||
    have ||
    (contender ? null : await commonsPhoto(clean(summary?.title || title).replace(/^Boxing career of /, ""), slug).catch(soft("commons")))
  );
}

const leadFile = (summary) => {
  const src = summary?.originalimage?.source || summary?.thumbnail?.source;
  return src ? decodeURIComponent(src.split("?")[0].split("/").pop()) : null;
};

async function photo(summary, slug) {
  const file = leadFile(summary);
  return file ? commonsFile(file, slug) : null;
}

/** Download a Commons file if it is freely licensed. */
async function commonsFile(file, slug) {
  const meta = await wikiGet(
    `https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=480&titles=${encodeURIComponent("File:" + file)}`,
    { maxAgeH: 24 * 30 },
  );
  const page = meta && JSON.parse(meta).query?.pages?.[0];
  const ii = page && !page.missing && page.imageinfo?.[0];
  if (!ii) return null; // not on Commons → probably non-free, skip
  const em = ii.extmetadata || {};
  const lic = em.LicenseShortName?.value || "";
  if (!/(CC|Public domain|PD|GFDL)/i.test(lic) || /non-free|fair use/i.test(lic)) return null;
  const strip = (h) => (h ? cheerio.load(h).text().replace(/\s+/g, " ").trim() : null);
  const imgUrl = (ii.thumburl || ii.url).replace("://thumb.wikimedia.org/", "://upload.wikimedia.org/").split("?")[0];
  const bin = await wikiGet(imgUrl, { binary: true, maxAgeH: 24 * 30 });
  if (!bin) return null;
  fs.mkdirSync(IMG_DIR, { recursive: true });
  fs.writeFileSync(path.join(IMG_DIR, `${slug}.jpg`), bin);
  return {
    src: `/img/fighters/${slug}.jpg`,
    file,
    author: strip(em.Artist?.value)?.slice(0, 120) || "Unknown",
    license: lic,
    licenseUrl: em.LicenseUrl?.value || null,
    sourceUrl: ii.descriptionurl,
  };
}

/** Average monthly English-Wikipedia pageviews over the last 6 full months (fan-interest signal). */
async function pageviews(title) {
  if (process.env.NO_PAGEVIEWS) return null;
  const now = new Date();
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0)); // last day of previous month
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 5, 1));
  const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, "");
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/${encodeURIComponent(
    title.replace(/ /g, "_"),
  )}/monthly/${ymd(start)}00/${ymd(end)}00`;
  // one polite attempt only: this API is often rate-limited for shared IPs; the site falls back to article size
  const t = await wikiGet(url, { maxAgeH: 24 * 7, attempts: 1 }).catch(() => null);
  const items = t ? JSON.parse(t).items ?? [] : [];
  return items.length ? Math.round(items.reduce((a, i) => a + i.views, 0) / items.length) : null;
}

async function loadFighter(candidates) {
  // some very famous fighters keep their record in a separate "Boxing career of …" article
  const all = [...candidates, ...candidates.map((t) => `Boxing career of ${t}`)];
  for (const title of all) {
    const html = await restHtml(title);
    if (!html) continue;
    const $ = cheerio.load(html);
    const table = findRecordTable($);
    if (!table.length) continue; // disambiguation page or not a boxer
    const canonical = $('link[rel="dc:isVersionOf"]').attr("href");
    return { $, table, bytes: html.length, title: canonical ? titleFromHref(canonical.split("/wiki/")[1] || title) : title };
  }
  return null;
}

// ───────────────────────────────────────── main
async function main() {
  console.log("• Current champions");
  const champs = await champions();
  const femaleChamps = await femaleChampions();
  console.log(`  ${champs.length} men's belts, ${femaleChamps.length} women's belts`);

  // roster: seed fighters + every current men's champion
  const roster = FIGHTERS.map((f) => ({
    slug: f.slug,
    candidates: [
      ...new Set(
        [f.wiki, `${f.first} ${f.last}`, ascii(`${f.first} ${f.last}`), `${f.first} ${f.last} (boxer)`, ascii(`${f.first} ${f.last} (boxer)`), ...(f.aliases ?? [])].filter(Boolean),
      ),
    ],
    division: f.division,
    sex: f.sex ?? "M",
    seed: true,
  }));
  for (const l of LEGENDS) {
    roster.push({ slug: l.slug, candidates: [l.wiki, ascii(l.wiki)], division: l.division, sex: l.sex ?? "M", seed: false, legend: true });
  }
  // other fighters the owner asked for (src/data/extras.ts); division from their latest bout
  for (const x of EXTRAS) {
    const slug = x.slug ?? slugify(x.wiki);
    if (!roster.some((r) => r.slug === slug || r.candidates.includes(x.wiki))) {
      roster.push({ slug, candidates: [x.wiki, ascii(x.wiki)], division: x.division, sex: "M", seed: false, extra: true });
    }
  }
  // the owner's top-25 lists: only names with an article of an active boxer (checked in importAll)
  for (const [division, names] of Object.entries(TOP25))
    for (const name of names) {
      const slug = slugify(name);
      const candidates = [...new Set([name, ascii(name), `${name} (boxer)`, `${ascii(name)} (boxer)`])];
      if (!roster.some((r) => r.slug === slug || candidates.some((c) => r.candidates.includes(c))))
        roster.push({ slug, candidates, division, sex: "M", seed: false, top: true });
    }
  for (const c of champs) {
    const slug = slugify(c.title);
    if (!roster.some((r) => r.slug === slug || r.candidates.includes(c.title))) {
      roster.push({ slug, candidates: [c.title], division: c.division, sex: "M", seed: false });
    }
  }
  for (const c of femaleChamps) {
    const slug = slugify(c.title);
    if (!roster.some((r) => r.slug === slug || r.candidates.includes(c.title))) {
      roster.push({ slug, candidates: [c.title], division: c.division, sex: "F", seed: false });
    }
  }

  // notable opponents found by earlier --notable runs (src/data/notable.json)
  const NOTABLE = fs.existsSync(NOTABLE_JSON) ? JSON.parse(fs.readFileSync(NOTABLE_JSON, "utf8")) : { added: [], rejected: [] };
  for (const n of NOTABLE.added) {
    if (!roster.some((r) => r.slug === n.slug || r.candidates.includes(n.wiki)))
      roster.push({ slug: n.slug, candidates: [n.wiki], division: n.division, sex: n.sex, seed: false, notable: true });
  }

  // European (EBU), British and Commonwealth champions (scripts/import-regional.mjs) who have an English article
  for (const hs of Object.values(REGIONAL_JSON.titles)) {
    for (const h of hs) {
      if (!h.wiki) continue;
      const slug = slugify(h.name);
      if (roster.some((r) => r.slug === slug || r.candidates.includes(h.wiki))) continue;
      const sex = h.division.startsWith("women-") ? "F" : "M";
      roster.push({ slug, candidates: [h.wiki], division: h.division, sex, seed: false, regional: true });
    }
  }

  const prev = fs.existsSync(OUT_JSON) ? JSON.parse(fs.readFileSync(OUT_JSON, "utf8")) : { fighters: {} };
  const fighters = DISCOVER ? { ...prev.fighters } : {};
  const failed = [];
  // Full refresh: Wikipedia throttles hard, so a run may not get through everyone in time (WIKI_MINUTES, set by
  // the weekly workflow). The fighters who matter most go first: those on the fight schedule, then by their
  // latest bout; whoever is left keeps last week's data.
  const FULL = !DISCOVER && !ONLY.length;
  const UPCOMING_JSON = path.join(ROOT, "src/data/upcoming.json");
  const scheduled = new Set(
    (fs.existsSync(UPCOMING_JSON) ? JSON.parse(fs.readFileSync(UPCOMING_JSON, "utf8")).events ?? [] : [])
      .flatMap((e) => e.bouts ?? [])
      .flatMap((b) => [b.a, b.b])
      .map((n) => fold(n ?? "")),
  );
  const lastBout = (r) => prev.fighters[r.slug]?.bouts?.[0]?.date ?? "";
  const onSchedule = (r) => [prev.fighters[r.slug]?.name, ...r.candidates].some((n) => n && scheduled.has(fold(n.replace(/\s*\(.*\)$/, ""))));
  const byPriority = (a, b) => Number(onSchedule(b)) - Number(onSchedule(a)) || Number(!!a.legend) - Number(!!b.legend) || lastBout(b).localeCompare(lastBout(a));
  const list = DISCOVER ? roster.filter((r) => !prev.fighters[r.slug]) : ONLY.length ? roster.filter((r) => ONLY.includes(r.slug)) : [...roster].sort(byPriority);
  const minutes = DISCOVER ? Number(process.env.NOTABLE_MINUTES || 120) : FULL && process.env.WIKI_MINUTES ? Number(process.env.WIKI_MINUTES) : Infinity;
  const deadline = Date.now() + minutes * 60e3;
  let timeUp = false;

  async function importAll(list, label = "") {
  for (const [i, r] of list.entries()) {
    if (Date.now() > deadline) {
      if (!timeUp) console.log(`\n• Time is up after ${i} of ${list.length}; the rest keep last week's data, the next run carries on.`);
      timeUp = true;
      break;
    }
    process.stdout.write(`• ${label}[${i + 1}/${list.length}] ${r.slug} … `);
    try {
      const got = await loadFighter(r.candidates);
      if (!got && r.notableCheck) {
        NOTABLE.rejected.push(r.candidates[0]);
        console.log("not a boxer / no record");
        continue;
      }
      if (!got && (r.contender || r.top)) {
        console.log("skipped (no record)");
        continue;
      }
      if (!got) {
        console.log("no boxing record found");
        failed.push(r.slug);
        if (prev.fighters[r.slug]) fighters[r.slug] = prev.fighters[r.slug];
        continue;
      }
      const { $, table, title, bytes } = got;
      const myBelts = champs.filter((c) => !c.secondary && (c.title === title || r.candidates.includes(c.title)));
      const anyChamp = champs.find((c) => c.title === title || r.candidates.includes(c.title));
      const dup = Object.values(fighters).find((f) => careerless(f.wiki) === careerless(title));
      if (dup) {
        // same article reached through another name (e.g. "Saúl Álvarez" vs "Canelo Álvarez"): merge belts, keep one profile
        dup.titles = [...new Set([...dup.titles, ...myBelts.map((c) => c.org)])];
        if (myBelts[0]) dup.division = myBelts[0].division;
        if (r.notableCheck) NOTABLE.rejected.push(r.candidates[0]);
        console.log(`duplicate of ${dup.slug}, merged`);
        continue;
      }
      const bouts = parseRecord($, table);
      if (r.contender) {
        // contenders must be established and active: 10+ pro bouts, fought in the last 18 months
        const last = bouts.map((b) => b.date).sort().at(-1);
        if (bouts.length < 10 || !last || Date.now() - Date.parse(last) > 548 * 864e5) {
          console.log(`skipped (${bouts.length} bouts, last ${last ?? "—"})`);
          continue;
        }
        const recentDiv = [...bouts].sort((a, b) => b.date.localeCompare(a.date)).find((b) => b.division)?.division;
        if (recentDiv) r.division = r.sex === "F" ? `women-${recentDiv}` : recentDiv;
      }
      if (r.top) {
        // a top-25 name must lead to someone active, not an old namesake
        const last = bouts.map((b) => b.date).sort().at(-1);
        if (!last || Date.now() - Date.parse(last) > 730 * 864e5) {
          console.log(`skipped (last bout ${last ?? "—"}: a namesake?)`);
          continue;
        }
      }
      if ((r.extra || r.top || r.notable) && !bouts.length) {
        console.log("skipped (empty record table)");
        continue;
      }
      if (r.notableCheck && bouts.length < 10) {
        NOTABLE.rejected.push(r.candidates[0]);
        console.log(`skipped (${bouts.length} bouts)`);
        continue;
      }
      if (r.extra || r.notable || r.notableCheck) {
        const recentDiv = [...bouts].sort((a, b) => b.date.localeCompare(a.date)).find((b) => b.division)?.division;
        if (recentDiv) r.division = r.sex === "F" ? `women-${recentDiv}` : recentDiv;
      }
      const summary = await restSummary(title);
      const views = (await pageviews(title).catch(() => null)) ?? prev.fighters[r.slug]?.views ?? null;
      if (r.notableCheck) {
        // notable = a free photo, a world title, or a well-read article
        const freePhoto = /\/wikipedia\/commons\//.test(summary?.originalimage?.source || summary?.thumbnail?.source || "");
        const why = [worldTitle(bouts) && "world title", freePhoto && "photo", (views ?? 0) >= NOTABLE_VIEWS && `${views} views`].filter(Boolean);
        if (!why.length) {
          NOTABLE.rejected.push(r.candidates[0]);
          console.log(`not notable (${bouts.length} bouts, ${views ?? 0} views)`);
          continue;
        }
        NOTABLE.added.push({ wiki: title, slug: r.slug, division: r.division, sex: r.sex });
        process.stdout.write(`notable (${why.join(", ")}): `);
      }
      const titles = myBelts.map((c) => c.org);
      const fChamp = femaleChamps.filter((c) => c.title === title || r.candidates.includes(c.title));
      const fTitles = fChamp.filter((c) => !c.secondary).map((c) => c.org);
      const champDivision = myBelts[0]?.division || anyChamp?.division || fChamp.find((c) => !c.secondary)?.division || fChamp[0]?.division;
      fighters[r.slug] = {
        slug: r.slug,
        wiki: title,
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
        name: NAME_OVERRIDE[r.slug] || clean(summary?.title || title).replace(/\s*\([^)]*\)$/, "").replace(/^Boxing career of /, ""),
        description: summary?.description || null,
        sex: r.sex,
        division: champDivision || r.division,
        seed: r.seed,
        ...(r.legend ? { legend: true } : {}),
        ...(r.regional ? { regional: true } : {}),
        titles: [...new Set([...titles, ...fTitles])],
        ...(() => {
          const ib = parseInfobox($);
          return { ...ib, country: COUNTRY_OVERRIDE[r.slug] || nationalityCode(ib.nationality) || countryCode(ib.birthPlace) };
        })(),
        story: parseLead($),
        articleBytes: bytes,
        views,
        image: await pickImage(r.slug, summary, title, prev.fighters[r.slug]?.image, r.contender || r.notable || r.notableCheck),
        bouts,
      };
      console.log(`${bouts.length} bouts${fighters[r.slug].image ? ", photo" : ""}`);
    } catch (e) {
      console.log(`error: ${e.message}`);
      failed.push(r.slug);
      if (prev.fighters[r.slug]) fighters[r.slug] = prev.fighters[r.slug];
    }
  }
  }

  await importAll(list);

  if (DISCOVER) {
    // every opponent with an article, most-fought first (an opponent of several tracked fighters matters more)
    const known = new Set(Object.values(fighters).map((f) => careerless(f.wiki)));
    const skip = new Set([...NOTABLE.rejected, ...NOTABLE.added.map((n) => n.wiki)]);
    const count = new Map();
    for (const f of Object.values(fighters))
      for (const b of f.bouts ?? []) {
        if (!b.opponentWiki || known.has(careerless(b.opponentWiki)) || skip.has(b.opponentWiki)) continue;
        const c = count.get(b.opponentWiki) ?? { n: 0, sex: f.sex, division: f.division };
        c.n++;
        count.set(b.opponentWiki, c);
      }
    const taken = new Set(Object.keys(fighters));
    const todo = [...count].sort((a, b) => b[1].n - a[1].n).map(([t, c]) => {
      let slug = slugify(t);
      for (let k = 2; taken.has(slug); k++) slug = `${slugify(t)}-${k}`;
      taken.add(slug);
      return { slug, candidates: [t], division: c.division.replace(/^women-/, ""), sex: c.sex, seed: false, notableCheck: true };
    });
    console.log(`\n• Notable opponents: ${todo.length} opponents with an article left to check`);
    await importAll(todo, "opponent ");
    fs.writeFileSync(NOTABLE_JSON, JSON.stringify({ added: NOTABLE.added, rejected: [...new Set(NOTABLE.rejected)].sort() }, null, 1) + "\n");
    console.log(`  ${NOTABLE.added.length} notable opponents in total, ${NOTABLE.rejected.length} checked and left out`);
  }

  // Contenders: everyone today's tracked fighters have fought in the last 3 years who has their own
  // Wikipedia article, is still active and has 10+ pro bouts. The rating engine then sorts them, so
  // every division gets a real top 10–15 instead of only the belt holders.
  if (!ONLY.length && !DISCOVER && !process.env.NO_CONTENDERS) {
    const since = new Date(Date.now() - 3 * 365 * 864e5).toISOString().slice(0, 10);
    const known = new Set(Object.values(fighters).map((f) => f.wiki));
    const seen = new Map();
    for (const f of Object.values(fighters)) {
      if (f.legend) continue;
      for (const b of f.bouts) {
        if (b.date < since || !b.opponentWiki || known.has(b.opponentWiki) || seen.has(b.opponentWiki)) continue;
        seen.set(b.opponentWiki, { sex: f.sex, division: f.division });
      }
    }
    const contenders = [...seen].map(([t, info]) => ({
      slug: slugify(t),
      candidates: [t],
      division: info.division,
      sex: info.sex,
      seed: false,
      contender: true,
    })).filter((r) => !fighters[r.slug]);
    console.log(`\n• Contenders: ${contenders.length} recent opponents with an article`);
    await importAll(contenders, "contender ");

    // second wave, only for men's divisions that still have fewer than 12 active fighters:
    // the recent opponents of everyone now in those divisions
    const activeIn = (d) =>
      Object.values(fighters).filter((f) => !f.legend && f.division === d && f.bouts.some((b) => Date.now() - Date.parse(b.date) < 548 * 864e5)).length;
    const thin = new Set(Object.values(fighters).filter((f) => f.sex === "M" && !f.legend).map((f) => f.division).filter((d) => activeIn(d) < 12));
    if (thin.size) {
      const known2 = new Set(Object.values(fighters).map((f) => f.wiki));
      const seen2 = new Map();
      for (const f of Object.values(fighters)) {
        if (f.legend || !thin.has(f.division)) continue;
        for (const b of f.bouts)
          if (b.date >= since && b.opponentWiki && !known2.has(b.opponentWiki) && !seen.has(b.opponentWiki) && !seen2.has(b.opponentWiki))
            seen2.set(b.opponentWiki, { sex: f.sex, division: f.division });
      }
      const wave2 = [...seen2].map(([t, info]) => ({ slug: slugify(t), candidates: [t], division: info.division, sex: info.sex, seed: false, contender: true })).filter((r) => !fighters[r.slug]);
      console.log(`\n• Thin divisions (${[...thin].join(", ")}): ${wave2.length} more candidates`);
      await importAll(wave2, "wave2 ");
    }
  }

  // ── sanity checks before anything is written ───────────────────────────────
  const merged = (ONLY.length && !DISCOVER) || (FULL && timeUp) ? { ...prev.fighters, ...fighters } : fighters;
  const problems = validate(merged, prev.fighters);
  for (const w of problems.warnings) console.log(`  ⚠ ${w}`);
  if (problems.fatal.length) {
    for (const e of problems.fatal) console.error(`  ✖ ${e}`);
    console.error("\nImport looks broken — src/data/wiki.json was NOT changed.");
    process.exit(1);
  }

  const out = {
    source: "English Wikipedia (CC BY-SA 4.0) and Wikimedia Commons",
    fetchedAt: new Date().toISOString().slice(0, 10),
    fighters: merged,
  };
  fs.writeFileSync(OUT_JSON, JSON.stringify(out, null, 1) + "\n");
  console.log(`\nWrote ${Object.keys(out.fighters).length} fighters to ${path.relative(ROOT, OUT_JSON)}.`);
  if (failed.length) console.log(`Not found / failed (${failed.length}): ${failed.join(", ")}`);
}

/** Won or defended a full world title (the four bodies, The Ring, or an old-era "world" title), not interim / regional ones. */
function worldTitle(bouts) {
  const minor = /interim|silver|regular|gold|diamond|emeritus|international|inter-?continental|continental|youth|latino|fedelatin|fecarbox|nabf|nabo|usba|asia|oriental|pan |european|ebu|british|commonwealth|regional|ibo|wbf|wbu|iba|ibc|gbu|opbf|north american|americas|african|caribbean|mexican|japanese|australian|national|state|silver|youth|minor/i;
  return bouts.some(
    (b) =>
      b.result === "W" &&
      (b.notes ?? "").split(";").some((c) => /^\s*(won|retained)\b/i.test(c) && /\b(WBA|WBC|IBF|WBO|The Ring|world|undisputed)\b/i.test(c) && /title/i.test(c) && !minor.test(c)),
  );
}

/**
 * Catches a broken import (Wikipedia layout change, network failure, typo in a record) before it
 * reaches the site. Fatal problems stop the import; warnings are only reported.
 */
function validate(next, prevFighters) {
  const fatal = [];
  const warnings = [];
  const today = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
  const core = (fs) => Object.values(fs).filter((f) => f.seed || f.legend || f.regional || (f.titles ?? []).length);
  const prevCore = core(prevFighters).length;
  if (!ONLY.length && prevCore && core(next).length < prevCore * 0.9)
    fatal.push(`only ${core(next).length} core fighters imported (was ${prevCore})`);
  for (const f of Object.values(next)) {
    const n = f.bouts.length;
    const old = prevFighters[f.slug];
    if (old && old.bouts.length >= 5 && n < old.bouts.length - 2)
      fatal.push(`${f.slug}: record shrank from ${old.bouts.length} to ${n} bouts`);
    if (f.bouts.some((b) => b.date > today)) warnings.push(`${f.slug}: bout dated in the future`);
    const nums = f.bouts.map((b) => b.no).filter(Boolean);
    if (new Set(nums).size !== nums.length) warnings.push(`${f.slug}: duplicate bout numbers`);
    const r = f.boxRecord;
    if (r) {
      const w = f.bouts.filter((b) => b.result === "W").length;
      const l = f.bouts.filter((b) => b.result === "L").length;
      const d = f.bouts.filter((b) => b.result === "D").length;
      if (r.wins !== undefined && r.losses !== undefined && (Math.abs(r.wins - w) > 1 || Math.abs(r.losses - l) > 1 || Math.abs((r.draws ?? 0) - d) > 1))
        warnings.push(`${f.slug}: table ${w}-${l}-${d} vs infobox ${r.wins}-${r.losses}-${r.draws ?? 0}`);
    }
  }
  return { fatal, warnings };
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
