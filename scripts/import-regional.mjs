// Current European (EBU), British (BBBofC, Lonsdale belt) and Commonwealth champions → src/data/regional.json.
// Only these three titles: no "WBO European", "WBC Silver" or other minor belts.
//
//   node scripts/import-regional.mjs
//
// Sources: the official sites for EBU (boxebu.com "Situation of the titles") and Commonwealth (commbc.com champions
// pages), which are more up to date than Wikipedia; the Wikipedia "Current champions" tables are the fallback and
// supply the article links. British: the "List of British <division> boxing champions" articles ("– present" reign).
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

const ROSTER = Object.values(JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/data/wiki.json"), "utf8")).fighters)
  .map((f) => ({ name: f.name, wiki: f.wiki })).filter((f) => f.name && f.wiki);
const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
const UA = { "User-Agent": "corner-boxing-data/1.0 (+https://corner.selephius12.workers.dev)" };
/** Visible text of an official page, one line per text node. */
async function lines(url) {
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  const $ = cheerio.load(await r.text());
  $("script, style, nav, header, footer, noscript").remove();
  const out = [];
  // text nodes in document order (walking elements would put a parent's text before its children's)
  const walk = (node) => {
    for (const n of node.children ?? []) {
      if (n.type === "text") { const t = n.data.replace(/\s+/g, " ").trim(); if (t) out.push(cheerio.load(`<p>${t}</p>`)("p").text()); }
      else walk(n);
    }
  };
  walk($("body")[0]);
  return out;
}

/** boxebu.com "Situation of the titles": main men's titles and the women's, not EBU Silver. */
async function ebuOfficial() {
  const L = await lines("https://www.boxebu.com/situation-of-the-titles/");
  const out = [];
  let part = null, d = null, block = [];
  const flush = () => {
    if (!part || part === "silver" || !d) return;
    const all = block.join(" | ");
    const at = all.search(/champion/i);
    if (at < 0 || /vacant/i.test(all.slice(0, at + 1))) return; // vacant (or no champion named)
    const name = all.slice(at + 8).replace(/^[\s:|]+/, "").split(/\s*[–—]\s*|\s+-\s*|\s+vs\b|\s*\|/i)[0].trim();
    if (name.length > 3) out.push({ division: part === "women" ? `women-${d}` : d, name });
  };
  for (const l of L) {
    if (/situation of the titles/i.test(l) || /^ebu silver$/i.test(l)) {
      flush(); d = null; block = [];
      part = /silver/i.test(l) ? "silver" : /female/i.test(l) ? "women" : "men";
      continue;
    }
    if (/^european boxing union/i.test(l)) { flush(); break; }
    const head = l === l.toUpperCase() && l.length < 30 ? (/^super[ -]light$/i.test(l) ? "super-lightweight" : division(l)) : null;
    if (head) { flush(); d = head; block = []; continue; }
    if (d) block.push(l);
  }
  return out;
}

/** commbc.com champions pages: name, then weight class. */
async function commonwealthOfficial() {
  const out = [];
  for (const [url, women] of [["https://commbc.com/male-champions/", false], ["https://commbc.com/female-champions/", true]]) {
    const L = await lines(url);
    for (let i = 0; i + 1 < L.length; i++) {
      const d = division(L[i + 1]);
      if (!d || division(L[i]) || /vacant/i.test(L[i]) || /skip to content/i.test(L[i])) continue;
      out.push({ division: women ? `women-${d}` : d, name: L[i] });
    }
  }
  return out;
}

/** Official names and holders, with the Wikipedia name and link when the same division has a holder with a shared surname. */
async function official(get, wikiTitleOf) {
  const wiki = await currentTable(wikiTitleOf).catch(() => []);
  let list;
  try {
    list = await get();
    if (list.length < 5) throw new Error(`only ${list.length} parsed`);
  } catch (e) {
    console.warn(`  ${wikiTitleOf}: official site failed (${e.message}); using Wikipedia`);
    return wiki;
  }
  const out = list.map((c) => {
    const words = new Set(fold(c.name).split(" "));
    const w = wiki.find((x) => x.division === c.division && fold(x.name).split(" ").some((t) => t.length > 2 && words.has(t)));
    if (w) return { division: c.division, name: w.name, wiki: w.wiki };
    // else a fighter we already track under the same name keeps its article link
    const known = ROSTER.find((f) => fold(f.name) === fold(c.name));
    return { ...c, name: known?.name ?? c.name, wiki: known?.wiki ?? null };
  });
  for (const c of out) if (!c.wiki) c.wiki = await boxerArticle(c.name);
  return out;
}

/** English Wikipedia article of a boxer with this name ("Name (boxer)" first), only if its opening says boxer. */
async function boxerArticle(name) {
  for (const title of [`${name} (boxer)`, name]) {
    const $ = await page(title).catch(() => null);
    const lead = $ ? text($, $("p").filter((_, p) => text($, p).length > 40).first()) : "";
    if (/\bboxer\b/i.test(lead) && fold(lead).includes(fold(name).split(" ").pop())) return title;
  }
  return null;
}

const titles = {
  EBU: await official(ebuOfficial, "European Boxing Union"),
  BRITISH: await british(),
  COMMONWEALTH: await official(commonwealthOfficial, "Commonwealth Boxing Council"),
};
// one person, one spelling: "Pat Brown" (Commonwealth) is "Patrick Brown" (British) in the same division
for (const k of ["EBU", "COMMONWEALTH"])
  for (const c of titles[k]) {
    const b = titles.BRITISH.find((x) => x.division === c.division && fold(x.name).split(" ").pop() === fold(c.name).split(" ").pop());
    if (b && (b.name !== c.name || !c.wiki) && (!c.wiki || c.wiki === b.wiki)) Object.assign(c, { name: b.name, wiki: b.wiki ?? c.wiki });
  }
for (const [k, v] of Object.entries(titles)) {
  console.log(`${k}: ${v.length} champions`);
  if (v.length < 5) throw new Error(`${k}: only ${v.length} champions parsed, page layout changed?`);
}
fs.writeFileSync(OUT, JSON.stringify({ fetchedAt: new Date().toISOString().slice(0, 10), titles }, null, 1) + "\n");
console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
