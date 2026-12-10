// Copies SVG country flags (country-flag-icons, MIT) to public/flags so they work on every OS
// (Windows does not render flag emoji). Runs automatically before dev/build.
import fs from "node:fs";
import path from "node:path";

const src = path.join(process.cwd(), "node_modules/country-flag-icons/3x2");
const dst = path.join(process.cwd(), "public/flags");
fs.mkdirSync(dst, { recursive: true });
let n = 0;
for (const f of fs.readdirSync(src)) if (f.endsWith(".svg")) (fs.copyFileSync(path.join(src, f), path.join(dst, f)), n++);
console.log(`copied ${n} flags`);
