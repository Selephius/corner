// Polite, cached fetcher for Wikipedia / Wikimedia.
// Wikimedia rate-limits unauthenticated clients, so requests are sequential,
// spaced out, retried with backoff, and cached on disk between runs.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const UA = "CORNER-boxing-ratings-build/0.1 (static-site data import; low volume)";
const CACHE = process.env.WIKI_CACHE_DIR || path.join(process.cwd(), ".wiki-cache");
const GAP_MS = Number(process.env.WIKI_GAP_MS || 1500);
let last = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function wikiGet(url, { binary = false, maxAgeH = 24, attempts = 7 } = {}) {
  fs.mkdirSync(CACHE, { recursive: true });
  const file = path.join(CACHE, crypto.createHash("sha1").update(url).digest("hex") + (binary ? ".bin" : ".txt"));
  if (fs.existsSync(file) && Date.now() - fs.statSync(file).mtimeMs < maxAgeH * 3600e3) {
    return binary ? fs.readFileSync(file) : fs.readFileSync(file, "utf8");
  }
  for (let attempt = 0; attempt < attempts; attempt++) {
    const wait = last + GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    let res;
    if (process.env.WIKI_DEBUG) process.stderr.write(`  → ${url.slice(0, 110)}\n`);
    try {
      res = await fetch(url, { headers: { "User-Agent": UA, "Api-User-Agent": UA }, signal: AbortSignal.timeout(30000) });
    } catch (e) {
      await sleep(5000 * (attempt + 1));
      continue;
    }
    if (process.env.WIKI_DEBUG) process.stderr.write(`  [${res.status} ${Date.now() - last}ms] ${url.slice(0, 110)}\n`);
    if (res.status === 404) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const throttled = res.status === 429 || (!binary && buf.subarray(0, 60).toString().startsWith("You are making too many"));
    if (throttled || res.status >= 500) {
      const ra = Number(res.headers.get("retry-after"));
      const backoff = ra > 0 ? Math.min(180, ra + 2) : Math.min(120, 15 * 2 ** attempt);
      if (attempt + 1 >= attempts) break;
      process.stderr.write(`  throttled (${res.status}), waiting ${backoff}s…\n`);
      await sleep(backoff * 1000);
      continue;
    }
    if (!res.ok) throw new Error(`${res.status} for ${url}`);
    fs.writeFileSync(file, buf);
    return binary ? buf : buf.toString("utf8");
  }
  throw new Error(`Gave up after retries: ${url}`);
}

export const restHtml = (title) =>
  wikiGet(`https://en.wikipedia.org/api/rest_v1/page/html/${encodeURIComponent(title.replace(/ /g, "_"))}?redirect=true`);
export const restSummary = async (title) => {
  const t = await wikiGet(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}?redirect=true`);
  return t ? JSON.parse(t) : null;
};
