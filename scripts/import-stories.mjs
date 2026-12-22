// Fighter stories of a similar length for every fighter and language.
//
//   node scripts/import-stories.mjs                 (run after import-wikipedia.mjs)
//   STORY_LANGS=en node scripts/import-stories.mjs  (only some languages)
//
// For each fighter in src/data/wiki.json it reads the article as plain text (English, and the
// Czech / Polish / German article linked from it), takes the lead and then the following
// sections in order (early life, career, …) and stops at a fixed length, so every profile's
// story box is filled about equally. Lists, tables, references and record sections are skipped.
// A local-language article too short for a full story is dropped; that page shows the English one.
// Output: src/data/stories.json  { en|cs|pl|de: { slug: { url, story[] } } }. Text: CC BY-SA 4.0.
import fs from "node:fs";
import path from "node:path";
import { wikiGet } from "./wiki-fetch.mjs";

const ALL = ["en", "cs", "pl", "de"];
const LANGS = (process.env.STORY_LANGS || ALL.join(",")).split(",").filter((l) => ALL.includes(l));
const MIN = 1700; // characters: stop adding paragraphs once the story is this long
const MAX = 2300; // …and never go beyond this (cut at a sentence end)
const MIN_LOCAL = 1100; // a local-language story shorter than this falls back to English

const ROOT = process.cwd();
const WIKI = path.join(ROOT, "src/data/wiki.json");
const OUT = path.join(ROOT, "src/data/stories.json");

// sections that are lists, tables or apparatus rather than narrative (en, cs, pl, de)
const SKIP =
  /refer|note|see also|external|further reading|bibliograph|record|filmograph|television|pay-per-view|ppv|exhibition|titles|honou?rs|awards|achievements|statistic|odkaz|související|poznámk|literatur|bilanc|zápasy|tituly|ocenění|przypis|zobacz|bibliografia|linki|lista walk|rekord|tytuły|osiągnięcia|nagrody|einzelnach|weblinks|siehe|anmerk|kampfbilanz|liste der|titel|erfolge|auszeichnungen|statistik/i;

const clean = (s) =>
  s
    .replace(/\[[^\]]*\]/g, "")
    .replace(/\b(pronounced|výslovnost|wym\.|Aussprache)\s*[;,:]?\s*(?=[;,)])/gi, "") // pronunciation stripped by the plain-text API
    .replace(/\(\s*[a-z]*(?:-[A-Za-z]+)*-[A-Z]{2,}[A-Za-z-]*;\s*/g, "(") // English respelling like "( ah-LEE;"
    .replace(/,\s*;/g, ";")
    .replace(/\(\s*[;,]\s*/g, "(")
    .replace(/\s*[;,]\s*\)/g, ")")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+([,.;])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
const enc = (t) => encodeURIComponent(t.replace(/ /g, "_"));

/** Cut text to at most n characters, at the end of a sentence when possible. */
function cut(text, n) {
  if (text.length <= n) return text;
  const head = text.slice(0, n);
  const end = Math.max(head.lastIndexOf(". "), head.lastIndexOf("! "), head.lastIndexOf("? "));
  return end > n * 0.4 ? head.slice(0, end + 1) : head.replace(/\s+\S*$/, "") + "…";
}

/** Plain-text article ("== Heading ==" lines) → story paragraphs of MIN..MAX characters. */
function buildStory(extract) {
  const paras = [];
  let skipping = false;
  let newSection = false;
  for (const raw of extract.split("\n")) {
    const line = raw.trim();
    const h = line.match(/^(=+)\s*(.*?)\s*\1$/);
    if (h) {
      // a level-2 heading decides for its whole section; sub-headings only switch skipping on
      skipping = h[1].length === 2 ? SKIP.test(h[2]) : skipping || SKIP.test(h[2]);
      newSection = true;
      continue;
    }
    const p = clean(line);
    if (skipping || p.length < 80 || /:$/.test(p)) continue;
    // glue very short paragraphs together so the story reads as a few solid blocks
    if (paras.length && paras[paras.length - 1].length < 320 && !newSection) paras[paras.length - 1] += " " + p;
    else paras.push(p);
    newSection = false;
  }
  const story = [];
  let len = 0;
  for (const p of paras) {
    if (len >= MIN) break;
    const room = MAX - len;
    if (room < 200) break;
    const piece = cut(p, room);
    story.push(piece);
    len += piece.length;
  }
  return { story, len };
}

async function langlinks(titles, lang) {
  const map = {};
  for (let i = 0; i < titles.length; i += 50) {
    const batch = titles.slice(i, i + 50);
    const base = `https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=langlinks&lllang=${lang}&lllimit=max&titles=${batch.map(encodeURIComponent).join("|")}`;
    let cont = "";
    do {
      // results come in pages: follow "continue" until every title has been answered
      const j = JSON.parse(await wikiGet(base + cont, { maxAgeH: 24 * 7 }));
      const back = {}; // normalized/redirected title → requested title
      for (const n of [...(j.query?.normalized || []), ...(j.query?.redirects || [])]) back[n.to] = back[n.from] ?? n.from;
      for (const p of j.query?.pages || []) {
        const link = p.langlinks?.[0]?.title;
        if (link) map[back[p.title] ?? p.title] = link;
      }
      cont = j.continue?.llcontinue ? `&llcontinue=${encodeURIComponent(j.continue.llcontinue)}` : "";
    } while (cont);
  }
  return map;
}

/** Whole article as plain text with "== Heading ==" lines (one article per request). */
async function extract(lang, title) {
  const url = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=extracts&explaintext=1&exsectionformat=wiki&titles=${encodeURIComponent(title)}`;
  const j = JSON.parse(await wikiGet(url, { maxAgeH: 24 * 6 }));
  const p = j.query?.pages?.[0];
  return p?.extract ? { title: p.title, text: p.extract } : null;
}

const db = JSON.parse(fs.readFileSync(WIKI, "utf8"));
const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
const ONLY = process.argv.slice(2); // optional: only these slugs (for testing); others are kept
const fighters = Object.values(db.fighters).filter((f) => !ONLY.length || ONLY.includes(f.slug));
const out = { source: "Wikipedia (CC BY-SA 4.0)", fetchedAt: new Date().toISOString().slice(0, 10) };
for (const l of ALL) if (prev[l] && !LANGS.includes(l)) out[l] = prev[l]; // languages not refreshed this run

// CI: stop fetching after STORIES_MINUTES; fighters not reached keep last week's story, and the file is still written
const deadline = process.env.STORIES_MINUTES ? Date.now() + Number(process.env.STORIES_MINUTES) * 60e3 : Infinity;
let timeUp = false;

for (const lang of LANGS) {
  if (Date.now() > deadline) {
    if (prev[lang]) out[lang] = { ...prev[lang], ...(out[lang] || {}) };
    continue;
  }
  const links = lang === "en" ? Object.fromEntries(fighters.map((f) => [f.wiki, f.wiki])) : await langlinks(fighters.map((f) => f.wiki), lang);
  out[lang] = ONLY.length ? { ...(prev[lang] || {}) } : {};
  let ok = 0,
    short = 0,
    failed = 0;
  for (const f of fighters) {
    if (!timeUp && Date.now() > deadline) (timeUp = true), console.log(`Time is up in ${lang}; the rest keep last week's stories.`);
    if (timeUp) {
      if (prev[lang]?.[f.slug] && !out[lang][f.slug]) out[lang][f.slug] = prev[lang][f.slug];
      continue;
    }
    const title = links[f.wiki];
    if (!title) continue;
    try {
      const art = await extract(lang, title);
      if (!art) continue;
      const { story, len } = buildStory(art.text);
      if (!story.length || (lang !== "en" && len < MIN_LOCAL)) {
        short++;
        continue;
      }
      out[lang][f.slug] = { url: `https://${lang}.wikipedia.org/wiki/${enc(art.title)}`, story };
      ok++;
    } catch (e) {
      failed++;
      console.log(`${lang} ${f.slug}: ${e.message.slice(0, 80)}`);
      if (prev[lang]?.[f.slug]) out[lang][f.slug] = prev[lang][f.slug];
    }
  }
  console.log(`${lang}: ${ok} stories, ${short} articles too short, ${failed} failed (${Object.keys(links).length} articles)`);
}

fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
console.log(`wrote ${path.relative(ROOT, OUT)}`);
