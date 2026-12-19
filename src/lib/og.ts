import path from "node:path";

// The licensed Commons photo (public/img/fighters) goes onto the card as a small JPEG data URL; author and licence are printed on it.
// sharp normalises the file type (a few ".jpg" files are really PNG) and size; without a readable photo the card is text only.
export async function photoOf(src: string | undefined, w = 520, h = 630) {
  if (!src) return null;
  try {
    const sharp = (await import("sharp")).default;
    const buf = await sharp(path.join(process.cwd(), "public", src))
      .rotate()
      .resize(w, h, { fit: "cover", position: "top" })
      .flatten({ background: "#0f1422" })
      .jpeg({ quality: 82 })
      .toBuffer();
    return `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

// The site's own faces on the share cards (OFL, from Fontsource): Big Shoulders for names and numbers, Libre Franklin for text.
// Each comes as a Latin and a Latin Extended file under one name, so "Á" or "ł" in a name still renders.
type OgFont = { name: string; data: Buffer; weight: 400 | 600 | 800; style: "normal" };
let fonts: Promise<OgFont[]> | null = null;
export function ogFonts() {
  return (fonts ??= (async () => {
    const { readFile } = await import("node:fs/promises");
    const dir = path.join(process.cwd(), "src", "lib", "og-fonts");
    const load = async (file: string, name: string, weight: OgFont["weight"]) => ({ name, weight, style: "normal" as const, data: await readFile(path.join(dir, file)) });
    return Promise.all([
      load("big-shoulders-latin-800-normal.woff", "Display", 800),
      load("big-shoulders-latin-ext-800-normal.woff", "Display", 800),
      load("libre-franklin-latin-400-normal.woff", "Text", 400),
      load("libre-franklin-latin-ext-400-normal.woff", "Text", 400),
      load("libre-franklin-latin-600-normal.woff", "Text", 600),
      load("libre-franklin-latin-ext-600-normal.woff", "Text", 600),
    ]);
  })());
}
