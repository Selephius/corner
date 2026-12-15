import { fmt, type I18n } from "@/i18n";
import { isStoppage, outcomeSide, type OutcomeKey, type Prediction } from "@/lib/predict";

type T = I18n["t"];
type Names = { a: string; b: string };

/** "Haney", "Spence" (not "Jr."): the name fans use. */
export const surname = (name: string) => {
  const parts = name.split(" ").filter((p) => !/^(jr|sr|ii|iii|iv)\.?$/i.test(p));
  return parts.at(-1) ?? name;
};

/** "Haney on points", "Paro by stoppage" in the reader's language. */
export function outcomeLabel(k: OutcomeKey, names: Names, t: T) {
  const name = surname(outcomeSide(k) === "a" ? names.a : names.b);
  return fmt(isStoppage(k) ? t.predict.stop : t.predict.points, { name });
}

const ORDER: OutcomeKey[] = ["aStop", "aPoints", "bPoints", "bStop"];
// red corner on the left, blue on the right; stoppages solid, decisions lighter
const SHADE: Record<OutcomeKey, string> = { aStop: "bg-blood", aPoints: "bg-blood/55", bPoints: "bg-corner-blue/55", bStop: "bg-corner-blue" };
const pc = (x: number) => `${Math.round(x * 100)} %`;

/** The full prediction for the compare page: likely result, how it ends, the rounds and why. */
export function PredictionPanel({ p, names, t, accuracy }: {
  p: Prediction;
  names: Names;
  t: T;
  accuracy?: { n: number; pct: number; clearPct: number } | null;
}) {
  const side = outcomeSide(p.likely);
  return (
    <section aria-labelledby="prediction" className="space-y-5">
      <h2 id="prediction" className="font-display text-2xl uppercase sm:text-3xl">{t.predict.title}</h2>

      <div>
        <p className="text-sm text-mute">{t.predict.likely}</p>
        <p className={`font-display text-4xl uppercase leading-tight sm:text-5xl ${side === "a" ? "text-blood" : "text-corner-blue"}`}>
          {outcomeLabel(p.likely, names, t)} <span className="text-canvas/60">{pc(p.outcomes[p.likely])}</span>
        </p>
      </div>

      <div>
        <div className="flex h-3 overflow-hidden rounded-full">
          {ORDER.map((k) => <div key={k} className={SHADE[k]} style={{ width: `${p.outcomes[k] * 100}%` }} title={`${outcomeLabel(k, names, t)} ${pc(p.outcomes[k])}`} />)}
        </div>
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
          {ORDER.map((k) => (
            <li key={k} className="flex items-baseline gap-2">
              <span className={`inline-block h-2.5 w-2.5 shrink-0 rounded-sm ${SHADE[k]}`} />
              <span className="min-w-0">{outcomeLabel(k, names, t)}</span>
              <span className="whitespace-nowrap font-display tabular">{pc(p.outcomes[k])}</span>
            </li>
          ))}
        </ul>
        {p.rounds && (
          <p className="mt-3 text-sm">
            {p.rounds[0] === p.rounds[1] ? fmt(t.predict.round, { from: p.rounds[0] }) : fmt(t.predict.rounds, { from: p.rounds[0], to: p.rounds[1] })}
          </p>
        )}
      </div>

      {p.reasons.length > 0 && (
        <div>
          <h3 className="text-sm text-mute">{t.predict.why}</h3>
          <ul className="mt-1 space-y-1.5">
            {p.reasons.map((r) => {
              const me = surname(r.side === "a" ? names.a : names.b);
              const other = surname(r.side === "a" ? names.b : names.a);
              return (
                <li key={r.kind + r.side} className="flex items-start gap-2.5">
                  <span className={`mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full ${r.side === "a" ? "bg-blood" : "bg-corner-blue"}`} />
                  <span>{fmt(t.predict.reasons[r.kind], { name: me, other, n: r.n, m: r.m ?? "" })}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <p className="max-w-2xl text-xs text-mute">
        {accuracy && accuracy.n > 0 && <>{fmt(t.predict.accuracy, accuracy)} </>}
        {t.compare.probNote}
      </p>
    </section>
  );
}
