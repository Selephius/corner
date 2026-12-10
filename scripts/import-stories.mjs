// Fighter stories in other languages, from that language's Wikipedia.
//
//   node scripts/import-stories.mjs            (run after import-wikipedia.mjs)
//
// For every fighter in src/data/wiki.json it asks the English article for its
// interlanguage links, then takes the lead section of the Czech / Spanish article.
// Output: src/data/stories.json  { cs: { slug: { url, story[] } }, es: { … } }.
// Fighters without an article in a language keep the English story on that page.
// Text is CC BY-SA 4.0; each page links to its source article.
import fs from "node:fs";
import path from "node:path";
import { wikiGet } from "./wiki-fetch.mjs";

const LANGS = (process.env.STORY_LANGS || "cs,es").split(",");
const ROOT = process.cwd();
const WIKI = path.join(ROOT, "src/data/wiki.json");
const OUT = path.join(ROOT, "src/data/stories.json");

const clean = (s) => s.replace(/\[[^\]]*\]/g, "").replace(/\s+/g, " ").trim();
const enc = (t) => encodeURIComponent(t.replace(/ /g, "_"));

/** Lead sections as plain text, 20 articles per request (TextExtracts), so a whole language is ~20 requests. */
async function intros(lang, titles) {
  const out = {};
  for (let i = 0; i < titles.length; i += 20) {
    const batch = titles.slice(i, i + 20);
    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=extracts&exintro=1&explaintext=1&exlimit=20&titles=${batch.map(encodeURIComponent).join("|")}`;
    const j = JSON.parse(await wikiGet(url, { maxAgeH: 24 * 7 }));
    const back = {};
    for (const n of [...(j.query.normalized || []), ...(j.query.redirects || [])]) back[n.to] = back[n.from] ?? n.from;
    for (const p of j.query.pages || []) {
      const paras = (p.extract || "")
        .split(/\n+/)
        .map(clean)
        .filter((t) => t.length > 40);
      if (paras.length) out[back[p.title] ?? p.title] = { title: p.title, story: paras };
    }
  }
  return out;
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

const db = JSON.parse(fs.readFileSync(WIKI, "utf8"));
const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
const fighters = Object.values(db.fighters);
const out = { source: "Wikipedia (CC BY-SA 4.0)", fetchedAt: new Date().toISOString().slice(0, 10) };

for (const lang of LANGS) {
  const links = await langlinks(fighters.map((f) => f.wiki), lang);
  out[lang] = {};
  let n = 0;
  let got = {};
  try {
    got = await intros(lang, [...new Set(Object.values(links))]);
  } catch (e) {
    console.log(`${lang}: ${e.message.slice(0, 100)} — keeping previous stories`);
  }
  for (const f of fighters) {
    const title = links[f.wiki];
    const hit = title && got[title];
    if (hit) {
      out[lang][f.slug] = { url: `https://${lang}.wikipedia.org/wiki/${enc(hit.title)}`, story: hit.story };
      n++;
    } else if (title && prev[lang]?.[f.slug]) out[lang][f.slug] = prev[lang][f.slug];
  }
  console.log(`${lang}: ${n} of ${fighters.length} fighters have a ${lang} article (${Object.keys(links).length} interlanguage links)`);
}

fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
console.log(`wrote ${path.relative(ROOT, OUT)}`);
