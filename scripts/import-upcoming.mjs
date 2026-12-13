// Upcoming fights: reads ESPN's public boxing schedule and writes src/data/upcoming.json.
// Only facts are kept (date, place, who fights whom, rounds, which belts); the page renders them in its own words.
// Run: node scripts/import-upcoming.mjs  (keeps the previous file if the page cannot be read or parsed)
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const SRC = "https://www.espn.com/boxing/story/_/id/12508267/boxing-schedule";
const OUT = new URL("../src/data/upcoming.json", import.meta.url);
const UA = "Mozilla/5.0 (compatible; CORNER-build/0.1)";

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };
const ORGS = ["WBA", "WBC", "IBF", "WBO", "The Ring"];
// ESPN uses "junior" names; our division slugs use "super"
const DIVS = [
  ["junior flyweight", "light-flyweight"], ["light flyweight", "light-flyweight"], ["junior bantamweight", "super-flyweight"],
  ["super flyweight", "super-flyweight"], ["junior featherweight", "super-bantamweight"], ["super bantamweight", "super-bantamweight"],
  ["junior lightweight", "super-featherweight"], ["super featherweight", "super-featherweight"], ["junior welterweight", "super-lightweight"],
  ["super lightweight", "super-lightweight"], ["junior middleweight", "super-welterweight"], ["super welterweight", "super-welterweight"],
  ["super middleweight", "super-middleweight"], ["light heavyweight", "light-heavyweight"], ["strawweight", "minimumweight"],
  ["minimumweight", "minimumweight"], ["flyweight", "flyweight"], ["bantamweight", "bantamweight"], ["featherweight", "featherweight"],
  ["lightweight", "lightweight"], ["welterweight", "welterweight"], ["middleweight", "middleweight"], ["cruiserweight", "cruiserweight"],
  ["heavyweight", "heavyweight"],
];

const decode = (s) =>
  s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

function division(text) {
  const l = text.toLowerCase();
  const women = /\bwomen'?s\b/.test(l);
  for (const [k, slug] of DIVS) if (l.includes(k)) return { division: women ? `women-${slug}` : slug, women };
  return { division: null, women };
}

function parseBout(line) {
  let s = line.trim();
  let title = false;
  if (/^title fight:\s*/i.test(s)) { title = true; s = s.replace(/^title fight:\s*/i, ""); }
  const m = s.match(/^(.+?)\s+vs\.?\s+(.+?)(?:,\s*(\d+)\s+rounds?)?(?:,\s*(.*))?$/i);
  if (!m) return null;
  const [, a, b, rounds, rest = ""] = m;
  const belts = ORGS.filter((o) => new RegExp(`\\b${o}\\b`).test(rest));
  const isTitle = title || /\btitles?\b/i.test(rest);
  return {
    a: a.trim(),
    b: b.trim(),
    rounds: rounds ? +rounds : null,
    ...division(rest),
    belts: isTitle ? belts : [],
    interim: /\binterim\b/i.test(rest),
    vacant: /\bvacant\b/i.test(rest),
    title: isTitle && belts.length > 0,
  };
}

function parse(html, today) {
  const i = html.indexOf("Full schedule");
  if (i < 0) throw new Error("schedule heading not found");
  const end = html.indexOf("<script", i);
  let t = html.slice(i, end > i ? end : i + 80000);
  t = t.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|h2|h3|li)>/gi, "\n").replace(/<[^>]+>/g, "");
  t = decode(t);
  const events = [];
  let ev = null;
  const [ty, tm] = today.split("-").map(Number);
  for (const raw of t.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const head = line.match(/^([A-Z][a-z]{2,4})\.?\s+(\d{1,2}):\s*(.+)$/);
    if (head && MONTHS[head[1].toLowerCase()]) {
      const mon = MONTHS[head[1].toLowerCase()];
      // the schedule runs forward from now: an earlier month than ~2 months ago belongs to next year
      const year = mon < tm - 2 ? ty + 1 : ty;
      const pm = head[3].match(/^(.*?)\s*(?:\(([^)]*)\))?\s*$/);
      ev = { date: `${year}-${String(mon).padStart(2, "0")}-${String(+head[2]).padStart(2, "0")}`, place: pm[1].trim(), tv: pm[2] ?? null, bouts: [] };
      events.push(ev);
      continue;
    }
    if (!ev) continue;
    if (/^(January|February|March|April|May|June|July|August|September|October|November|December)$/.test(line)) continue;
    const b = parseBout(line);
    if (b) ev.bouts.push(b);
    else if (line.length > 200 || /function|window\./.test(line)) break;
  }
  return events.filter((e) => e.bouts.length);
}

const today = new Date().toISOString().slice(0, 10);
try {
  const res = await fetch(SRC, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const events = parse(await res.text(), today);
  if (events.length < 2) throw new Error(`only ${events.length} events parsed`);
  const data = { fetchedAt: today, source: SRC, events };
  writeFileSync(OUT, JSON.stringify(data, null, 1) + "\n");
  console.log(`upcoming: ${events.length} events, ${events.reduce((n, e) => n + e.bouts.length, 0)} bouts`);
} catch (e) {
  console.warn(`upcoming: kept previous file (${e.message})`);
  if (!existsSync(OUT)) writeFileSync(OUT, JSON.stringify({ fetchedAt: today, source: SRC, events: [] }, null, 1) + "\n");
  else JSON.parse(readFileSync(OUT, "utf8"));
}
