// Approved fan suggestions → src/data/corrections.json (read by data.ts at build time).
// The Supabase function approved_suggestions() is public (no names of senders), so the publishable key is enough.
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "src/data/corrections.json");
const site = fs.readFileSync(path.join(process.cwd(), "src/lib/site.ts"), "utf8");
const URL_ = site.match(/SUPABASE_URL = "([^"]+)"/)?.[1];
const KEY = site.match(/SUPABASE_KEY = "([^"]+)"/)?.[1];
if (!URL_ || !KEY) throw new Error("Supabase settings not found in src/lib/site.ts");

// A failure here must never stop the weekly refresh: keep the existing file and go on.
const r = await fetch(`${URL_}/rest/v1/rpc/approved_suggestions`, {
  method: "POST",
  headers: { apikey: KEY, "Content-Type": "application/json" },
  body: "{}",
}).catch((e) => (console.warn(`corrections: ${e.cause?.code ?? e.message}`), null));
if (!r?.ok) {
  console.warn(`corrections: Supabase did not answer (${r?.status ?? "no connection"}); keeping the existing file`);
  process.exit(0);
}
const items = await r.json();
const next = JSON.stringify({ items }, null, 1) + "\n";
if (!fs.existsSync(OUT) || fs.readFileSync(OUT, "utf8") !== next) fs.writeFileSync(OUT, next);
console.log(`corrections: ${items.length} approved (${items.filter((x) => x.kind === "fact").length} facts applied automatically)`);
