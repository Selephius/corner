import { fmt, type I18n } from "@/i18n";
import { LOCALE_META, type Locale } from "@/i18n/config";
import { isStoppage, outcomeSide, type OutcomeKey, type Prediction } from "@/lib/predict";

type T = I18n["t"];
type Names = { a: string; b: string };

/** "Haney", "Spence" (not "Jr."): the name fans use. */
const SUFFIX = /^(jr|sr|ii|iii|iv)\.?$/i;
const PARTICLE = /^(de|del|della|di|da|dos|das|la|le|el|van|von|der|den|ten|st\.?)$/i;
export const surname = (name: string) => {
  const parts = name.trim().split(/\s+/).filter((p) => !SUFFIX.test(p));
  if (parts.length < 2) return parts[0] ?? name;
  // "De La Hoya", "Van Der Merwe": keep the particles in front of the last word
  let i = parts.length - 1;
  while (i > 1 && PARTICLE.test(parts[i - 1])) i--;
  return parts.slice(i).join(" ");
};

/** "45 %" in Czech, German; "45%" in English, Polish: whatever the language's own rule is. */
export const percent = (whole: number, locale: Locale) =>
  new Intl.NumberFormat(LOCALE_META[locale].intl, { style: "percent", maximumFractionDigits: 0 }).format(whole / 100);

/** Whole percents that add up to exactly 100 (largest remainder), so the legend never shows 99 or 101. */
export function wholePercents(values: number[]) {
  const raw = values.map((v) => v * 100);
  const out = raw.map(Math.floor);
  let left = 100 - out.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - out[i], i]).sort((x, y) => y[0] - x[0]).forEach(([, i]) => { if (left-- > 0) out[i]++; });
  return out;
}

/** "Haney on points", "Paro by stoppage" in the reader's language. */
export function outcomeLabel(k: OutcomeKey, names: Names, t: T) {
  const name = surname(outcomeSide(k) === "a" ? names.a : names.b);
  return fmt(isStoppage(k) ? t.predict.stop : t.predict.points, { name });
}

const ORDER: OutcomeKey[] = ["aStop", "aPoints", "bPoints", "bStop"];
// red corner on the left, blue on the right; stoppages solid, decisions lighter
const SHADE: Record<OutcomeKey, string> = { aStop: "bg-blood", aPoints: "bg-blood/55", bPoints: "bg-corner-blue/55", bStop: "bg-corner-blue" };

/** The full prediction for the compare page: likely result, how it ends, the rounds and why. */
export function PredictionPanel({ p, names, t, locale, accuracy }: {
  p: Prediction;
  locale: Locale;
  names: Names;
  t: T;
  accuracy?: { n: number; pct: number; clearPct: number } | null;
}) {
  const side = outcomeSide(p.likely);
  const shown = Object.fromEntries(ORDER.map((k, i) => [k, wholePercents(ORDER.map((o) => p.outcomes[o]))[i]])) as Record<OutcomeKey, number>;
  const pc = (k: OutcomeKey) => percent(shown[k], locale);
  return (
    <section aria-labelledby="prediction" className="space-y-5">
      <h2 id="prediction" className="font-display text-2xl uppercase sm:text-3xl">{t.predict.title}</h2>

      <div>
        <p className="text-sm text-mute">{t.predict.likely}</p>
        <p className={`font-display text-4xl uppercase leading-tight sm:text-5xl ${side === "a" ? "text-blood" : "text-corner-blue"}`}>
          {outcomeLabel(p.likely, names, t)} <span className="text-canvas/60">{pc(p.likely)}</span>
        </p>
      </div>

      <div>
        <div className="flex h-3 overflow-hidden rounded-full" role="img" aria-label={ORDER.map((k) => `${outcomeLabel(k, names, t)} ${pc(k)}`).join(", ")}>
          {ORDER.map((k) => <div key={k} aria-hidden="true" className={SHADE[k]} style={{ width: `${p.outcomes[k] * 100}%` }} />)}
        </div>
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
          {ORDER.map((k) => (
            <li key={k} className="flex items-baseline gap-2">
              <span aria-hidden="true" className={`inline-block h-2.5 w-2.5 shrink-0 rounded-sm ${SHADE[k]}`} />
              <span className="min-w-0">
                {outcomeLabel(k, names, t)}{" "}
                <span className="whitespace-nowrap font-display tabular">{pc(k)}</span>
              </span>
            </li>
          ))}
        </ul>
        {p.rounds && (
          <p className="mt-3 text-sm">
            {p.rounds[0] === p.rounds[1] ? fmt(t.predict.round, { from: p.rounds[0] }) : fmt(t.predict.rounds, { from: p.rounds[0], to: p.rounds[1] })}
          </p>
        )}
      </div>

      {/* the two corners face each other: red (first-named) on the left, blue mirrored on the right */}
      <div className="grid max-w-4xl gap-6 border-t border-mute/30 pt-5 sm:grid-cols-2 sm:gap-10">
        {(["a", "b"] as const).map((corner) => {
          const fav = (p.pA >= 0.5 ? "a" : "b") === corner;
          const list = fav ? p.reasons : p.chances;
          const name = surname(corner === "a" ? names.a : names.b);
          const other = surname(corner === "a" ? names.b : names.a);
          const win = wholePercents([p.pA, 1 - p.pA])[corner === "a" ? 0 : 1];
          const red = corner === "a";
          return (
            <div
              key={corner}
              className={`border-l-2 pl-4 ${red ? "border-blood" : "border-corner-blue sm:border-l-0 sm:border-r-2 sm:pl-0 sm:pr-4 sm:text-right"}`}
            >
              <p className="leading-none">
                <span className={`font-display text-5xl tabular ${red ? "text-blood" : "text-corner-blue"}`}>{percent(win, locale)}</span>{" "}
                <span className="text-sm text-mute">{t.predict.winChance}</span>
              </p>
              <h3 className="mt-1 text-sm text-mute">{fmt(fav ? t.predict.whyFav : t.predict.whyDog, { name })}</h3>
              {list.length > 0 && (
                <ul className="mt-2 space-y-1.5">
                  {list.map((r) => (
                    <li key={`${r.kind}-${r.side}`}>{fmt(t.predict.reasons[r.kind], { name, other, n: r.n, m: r.m ?? "", s: r.s ?? "" })}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <p className="max-w-2xl text-xs text-mute">
        {accuracy && accuracy.n > 0 && <>{fmt(t.predict.accuracy, accuracy)} </>}
        {t.compare.probNote}
      </p>
    </section>
  );
}
