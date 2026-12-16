// Current European (EBU), British (BBBofC, Lonsdale belt) and Commonwealth champions from English Wikipedia
// → src/data/regional.json. Only these three titles: no "WBO European", "WBC Silver" or other minor belts.
//
//   node scripts/import-regional.mjs
//
// Sources: the "Current champions" tables on the EBU and Commonwealth Boxing Council articles, and the
// "List of British <division> boxing champions" articles (the reign that runs "– present").
// Champions without a CORNER. profile are added to the roster by import-wikipedia.mjs on its next run.
import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import { wikiGet } from "./wiki-fetch.mjs";

const OUT = path.join(process.cwd(), "src/data/regional.json");
const DAY = 24;

const DIVS = [
  ["minimumweight", /^(minimum|mini|straw)[ -]?weight/i],
  ["light-flyweight", /^(light|junior)[ -]flyweight/i],
  ["super-flyweight", /^(super|junior)[ -]flyweight/i],
  ["flyweight", /^flyweight/i],
  ["super-bantamweight", /^(super|junior)[ -]bantamweight/i],
  ["bantamweight", /^bantamweight/i],
  ["super-featherweight", /^(super|junior)[ -]featherweight/i],
  ["featherweight", /^featherweight/i],
  ["super-lightweight", /^((super|junior)[ -]lightweight|(light|junior)[ -]welterweight)/i],
  ["lightweight", /^lightweight/i],
  ["super-welterweight", /^((super|junior)[ -]welterweight|(light|junior)[ -]middleweight)/i],
  ["welterweight", /^welterweight/i],
  ["super-middleweight", /^super[ -]middleweight/i],
  ["middleweight", /^middleweight/i],
  ["light-heavyweight", /^light[ -]heavyweight/i],
  ["cruiserweight", /^(cruiserweight|junior heavyweight)/i],
  ["heavyweight", /^heavyweight/i],
];
const division = (s) => DIVS.find(([, re]) => re.test(s.trim()))?.[0] ?? null;
const text = ($, el) => $(el).text().replace(/\[[^\]]*\]/g, "").replace(/\s+/g, " ").trim();
const wikiTitle = (href) => {
  const m = href?.match(/^(?:https?:\/\/en\.wikipedia\.org)?\/wiki\/([^#?]+)/) ?? href?.match(/^\.\/([^#?]+)/);
  if (!m || m[1].includes(":") || /redlink/.test(href)) return null;
  return decodeURIComponent(m[1]).replace(/_/g, " ");
};
/** Link to the fighter's article: the cell may start with a flag linking to the country. */
const nameLink = ($, cell, name) => wikiTitle($(cell).find("a").filter((_, a) => { const t = text($, a); return t.length > 2 && name.includes(t); }).first().attr("href"));
const page = async (title) => {
  const h = await wikiGet(`https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`, { maxAgeH: DAY });
  return h ? cheerio.load(h) : null;
};

/** "Current champions" section with Male / Female tables (EBU, Commonwealth). */
async function currentTable(title) {
  const $ = await page(title);
  if (!$) throw new Error(`missing page ${title}`);
  const out = [];
  let inSection = false, women = false;
  // headings and tables in document order (the article HTML may wrap sections in <section> elements)
  $("h2, h3, table").each((_, el) => {
    if (el.tagName === "h2" || el.tagName === "h3") {
      const heading = text($, el);
      if (el.tagName === "h2") inSection = /current champions/i.test(heading);
      if (inSection) women = /female|women/i.test(heading);
      return;
    }
    if (!inSection || $(el).parents("table").length) return;
    $(el).find("tr").each((__, tr) => {
      const cells = $(tr).find("td, th");
      if (cells.length < 2) return;
      const d = division(text($, cells[0]));
      const name = text($, cells[1]);
      if (!d || !name || /vacant/i.test(name)) return;
      out.push({ division: women ? `women-${d}` : d, name, wiki: nameLink($, cells[1], name) });
    });
  });
  return out;
}

/** British champions: the reign that runs "– present" in each division's list. */
async function british() {
  const names = {
    heavyweight: ["heavyweight"],
    cruiserweight: ["cruiserweight"],
    "light-heavyweight": ["light-heavyweight", "light heavyweight"],
    "super-middleweight": ["super-middleweight", "super middleweight"],
    middleweight: ["middleweight"],
    "super-welterweight": ["light-middleweight", "light middleweight", "super-welterweight"],
    welterweight: ["welterweight"],
    "super-lightweight": ["light-welterweight", "light welterweight", "super-lightweight"],
    lightweight: ["lightweight"],
    "super-featherweight": ["super-featherweight", "super featherweight"],
    featherweight: ["featherweight"],
    "super-bantamweight": ["super-bantamweight", "super bantamweight"],
    bantamweight: ["bantamweight"],
    "super-flyweight": ["super-flyweight", "super flyweight"],
    flyweight: ["flyweight"],
  };
  const out = [];
  for (const [d, variants] of Object.entries(names)) {
    let $ = null;
    for (const v of variants) if (($ = await page(`List of British ${v} boxing champions`))) break;
    if (!$) { console.warn(`  British ${d}: no list page`); continue; }
    let found = null;
    $("table.wikitable tr").each((_, tr) => {
      const cells = $(tr).find("td, th");
      if (cells.length < 2) return;
      if (/[–—-]\s*present/i.test(text($, cells[1]))) found = { division: d, name: text($, cells[0]).replace(/\s*\(\d+\)$/, ""), wiki: nameLink($, cells[0], text($, cells[0])) };
    });
    if (found) out.push(found);
    else console.log(`  British ${d}: vacant`);
  }
  return out;
}

const titles = {
  EBU: await currentTable("European Boxing Union"),
  BRITISH: await british(),
  COMMONWEALTH: await currentTable("Commonwealth Boxing Council"),
};
for (const [k, v] of Object.entries(titles)) {
  console.log(`${k}: ${v.length} champions`);
  if (v.length < 5) throw new Error(`${k}: only ${v.length} champions parsed, page layout changed?`);
}
fs.writeFileSync(OUT, JSON.stringify({ fetchedAt: new Date().toISOString().slice(0, 10), titles }, null, 1) + "\n");
console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
