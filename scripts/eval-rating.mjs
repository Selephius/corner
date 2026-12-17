// Scores the rating model on every past bout: each prediction is made from ratings BEFORE the bout.
// Compare parameter changes (src/lib/rating/params.ts) without touching the code:
//
//   node scripts/eval-rating.mjs                                   # current settings
//   node scripts/eval-rating.mjs '{"homeEdge":30}' '{"agePerYear":8}'   # each JSON = one variant vs. current
//
// Log loss (lower = better) is the main score: it rewards confident right calls and punishes confident wrong ones.
// "site" = bouts between two tracked fighters with 3+ earlier bouts each (the accuracy shown on the site).
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

if (process.env.EVAL_CHILD) {
  const { createJiti } = await import("jiti");
  const jiti = createJiti(import.meta.url, { alias: { "@": path.join(ROOT, "src") }, interopDefault: true });
  const { RATING } = await jiti.import(path.join(ROOT, "src/lib/rating/params.ts"));
  const o = JSON.parse(process.env.EVAL_CHILD);
  for (const [k, v] of Object.entries(o)) RATING[k] = v && typeof v === "object" && !Array.isArray(v) ? { ...RATING[k], ...v } : v;
  const { getPredictionLog } = await jiti.import(path.join(ROOT, "src/lib/data.ts"));
  // compact rows; exit only after the pipe has taken everything
  const rows = getPredictionLog().map((r) => [r.date, +r.p.toFixed(5), r.y, r.tracked ? 1 : 0, r.priorA, r.priorB, r.world ? 1 : 0]);
  process.stdout.write(JSON.stringify(rows), () => process.exit(0));
} else {
  await main();
}

async function main() {

const run = (o) =>
  JSON.parse(
    execFileSync(process.execPath, [fileURLToPath(import.meta.url)], { cwd: ROOT, env: { ...process.env, EVAL_CHILD: JSON.stringify(o) }, maxBuffer: 1 << 28 }).toString(),
  ).map(([date, p, y, tracked, priorA, priorB, world]) => ({ date, p, y, tracked: !!tracked, priorA, priorB, world: !!world }));

const score = (rows) => {
  const n = rows.length;
  if (!n) return { n: 0 };
  let ll = 0, br = 0, hit = 0;
  for (const r of rows) {
    const p = Math.min(1 - 1e-6, Math.max(1e-6, r.p));
    ll -= r.y ? Math.log(p) : Math.log(1 - p);
    br += (p - r.y) ** 2;
    hit += (p > 0.5) === (r.y === 1) ? 1 : p === 0.5 ? 0.5 : 0;
  }
  return { n, logLoss: ll / n, brier: br / n, acc: hit / n };
};
const slices = (log) => {
  const site = log.filter((r) => r.tracked && r.priorA >= 3 && r.priorB >= 3);
  return {
    site: score(site),
    "site <2019": score(site.filter((r) => r.date < "2019")),
    "site 2019+": score(site.filter((r) => r.date >= "2019")),
    "tracked, any": score(log.filter((r) => r.tracked)),
    "world title": score(site.filter((r) => r.world)),
  };
};
const calibration = (log) => {
  const site = log.filter((r) => r.tracked && r.priorA >= 3 && r.priorB >= 3).map((r) => (r.p >= 0.5 ? r : { ...r, p: 1 - r.p, y: 1 - r.y }));
  const edges = [0.5, 0.6, 0.7, 0.8, 0.9, 1.01];
  return edges.slice(0, -1).map((lo, i) => {
    const b = site.filter((r) => r.p >= lo && r.p < edges[i + 1]);
    const mean = b.reduce((s, r) => s + r.p, 0) / (b.length || 1);
    const won = b.reduce((s, r) => s + r.y, 0) / (b.length || 1);
    return `  favourite ${Math.round(lo * 100)}–${Math.min(100, Math.round(edges[i + 1] * 100))} %: ${String(b.length).padStart(4)} bouts, predicted ${(mean * 100).toFixed(0)} %, won ${(won * 100).toFixed(0)} %`;
  });
};
const fmt = (s, base) =>
  !s.n
    ? "—"
    : `n ${String(s.n).padStart(5)}  logLoss ${s.logLoss.toFixed(4)}${base ? ` (${s.logLoss - base.logLoss >= 0 ? "+" : ""}${(s.logLoss - base.logLoss).toFixed(4)})` : ""}  brier ${s.brier.toFixed(4)}  acc ${(s.acc * 100).toFixed(1)} %`;

const baseLog = run({});
const base = slices(baseLog);
console.log("current settings");
for (const [k, v] of Object.entries(base)) console.log(`  ${k.padEnd(14)} ${fmt(v)}`);
console.log(calibration(baseLog).join("\n"));
for (const arg of process.argv.slice(2)) {
  const s = slices(run(JSON.parse(arg)));
  console.log(`\n${arg}`);
  for (const [k, v] of Object.entries(s)) console.log(`  ${k.padEnd(14)} ${fmt(v, base[k])}`);
}
}
