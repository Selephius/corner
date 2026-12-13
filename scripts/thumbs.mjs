// Small WebP versions of photos, so lists and avatars do not download full-size pictures.
//   public/thumbs/s/<slug>.webp   128×128 square (avatars up to 64 px on 2× screens)
//   public/thumbs/p/<slug>.webp   256×336 portrait (legend cards)
//   public/thumbs/belts/<name>.webp  640 px wide (special-belt cards)
// Existing, up-to-date thumbnails are skipped. Runs before dev/build; the files are committed,
// so a build machine without sharp still has them.
import fs from "node:fs";
import path from "node:path";

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.warn("thumbs: sharp not available, using committed thumbnails");
  process.exit(0);
}

const root = process.cwd();
const jobs = [
  { from: "public/img/fighters", to: "public/thumbs/s", make: (s) => s.resize(128, 128, { fit: "cover", position: "top" }).webp({ quality: 72 }) },
  { from: "public/img/fighters", to: "public/thumbs/p", make: (s) => s.resize(256, 336, { fit: "cover", position: "top" }).webp({ quality: 72 }) },
  { from: "public/img/special-belts", to: "public/thumbs/belts", make: (s) => s.resize({ width: 640, withoutEnlargement: true }).webp({ quality: 75 }) },
];
let made = 0;
for (const j of jobs) {
  const src = path.join(root, j.from);
  const dst = path.join(root, j.to);
  if (!fs.existsSync(src)) continue;
  fs.mkdirSync(dst, { recursive: true });
  const want = new Set();
  for (const f of fs.readdirSync(src)) {
    if (!/\.(jpe?g|png|webp)$/i.test(f)) continue;
    const out = path.join(dst, f.replace(/\.[^.]+$/, ".webp"));
    want.add(path.basename(out));
    const inp = path.join(src, f);
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(inp).mtimeMs) continue;
    await j.make(sharp(inp).rotate()).toFile(out);
    made++;
  }
  // drop thumbnails whose photo is gone
  for (const f of fs.readdirSync(dst)) if (!want.has(f)) fs.rmSync(path.join(dst, f));
}
console.log(`thumbs: ${made} made`);
