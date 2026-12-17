"use client";
import { useEffect, useState } from "react";
import { useAccount } from "@/components/Account";
import { useI18n } from "@/i18n/client";
import { getSupabase } from "@/lib/supabase";

type Kind = "fact" | "bout" | "fighter" | "photo";
const httpUrl = (s: string) => /^https?:\/\/[^\s]+$/i.test(s.trim()) && s.length <= 500;
const commonsFile = (s: string) => /^https:\/\/commons\.wikimedia\.org\/wiki\/File:[^\s]+$/i.test(s.trim());
const field = "w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-base text-white placeholder:text-mute focus:border-canvas focus:outline-none";

/** Opens the "suggest a correction" form for a fighter (or, with no slug, for a missing boxer). */
export function SuggestButton({ slug, name, hasPhoto = true, missing = false }: { slug?: string; name?: string; hasPhoto?: boolean; missing?: boolean }) {
  const { t } = useI18n();
  const acc = useAccount();
  const [open, setOpen] = useState(false);
  if (!acc) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => (acc.user ? setOpen(true) : acc.openSignIn())}
        className="inline-flex items-center rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-zinc-300 hover:border-mute hover:text-white"
      >
        {missing ? t.suggest.missingButton : !hasPhoto ? t.suggest.photoButton : t.suggest.button}
      </button>
      {open && <SuggestDialog slug={slug} name={name} first={missing ? "fighter" : !hasPhoto ? "photo" : "fact"} missing={missing} onClose={() => setOpen(false)} />}
    </>
  );
}

function SuggestDialog({ slug, name, first, missing, onClose }: { slug?: string; name?: string; first: Kind; missing: boolean; onClose: () => void }) {
  const { t, stance } = useI18n();
  const S = t.suggest;
  const [kind, setKind] = useState<Kind>(first);
  const [fld, setFld] = useState("height");
  const [value, setValue] = useState("");
  const [opponent, setOpponent] = useState("");
  const [date, setDate] = useState("");
  const [result, setResult] = useState("win");
  const [method, setMethod] = useState("");
  const [file, setFile] = useState("");
  const [bname, setBname] = useState("");
  const [source, setSource] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [bad, setBad] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function build(): { payload: Record<string, string>; source_url: string } | null {
    const src = source.trim();
    if (kind === "photo") return commonsFile(file) ? { payload: {}, source_url: file.trim() } : null;
    if (!httpUrl(src)) return null;
    if (kind === "fact") {
      const v = value.trim();
      const n = Number(v);
      const ok =
        ((fld === "height" || fld === "reach") && n >= 100 && n <= 260) ||
        (fld === "country" && /^[A-Za-z]{2}$/.test(v)) ||
        (fld === "dob" && /^\d{4}-\d{2}-\d{2}$/.test(v)) ||
        (fld === "stance" && /^(Orthodox|Southpaw|Switch)$/.test(v));
      return ok ? { payload: { field: fld, value: fld === "country" ? v.toUpperCase() : v }, source_url: src } : null;
    }
    if (kind === "bout") {
      return opponent.trim().length >= 2 && /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? { payload: { opponent: opponent.trim().slice(0, 80), date, result, method: method.trim().slice(0, 40) }, source_url: src }
        : null;
    }
    return bname.trim().length >= 3 ? { payload: { name: bname.trim().slice(0, 80) }, source_url: src } : null;
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const b = build();
    if (!b) return setBad(true);
    setBad(false);
    setState("sending");
    try {
      const sb = await getSupabase();
      const { error } = await sb.from("suggestions").insert({ kind, fighter_slug: kind === "fighter" ? null : slug ?? null, payload: b.payload, source_url: b.source_url });
      setState(error ? "error" : "sent");
    } catch {
      setState("error");
    }
  }

  const kinds: [Kind, string][] = missing ? [["fighter", S.kindFighter]] : [["fact", S.kindFact], ["bout", S.kindBout], ["photo", S.kindPhoto]];
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-16" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="suggest-title" className="w-full max-w-md rounded-xl border border-line bg-panel p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <h2 id="suggest-title" className="font-display text-2xl uppercase">{missing ? S.missingTitle : S.title}{name ? <span className="block text-base normal-case text-mute">{name}</span> : null}</h2>
          <button type="button" onClick={onClose} aria-label={t.account.close} className="-mr-1 -mt-1 px-2 text-xl leading-none text-mute hover:text-white">×</button>
        </div>
        {state === "sent" ? (
          <p className="mt-4 text-sm text-zinc-300" role="status">{S.sent}</p>
        ) : (
          <form onSubmit={send} className="mt-3 space-y-3 text-sm">
            {kinds.length > 1 && (
              <label className="block">
                <span className="mb-1 block text-mute">{S.what}</span>
                <select value={kind} onChange={(e) => setKind(e.target.value as Kind)} className={field}>
                  {kinds.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </label>
            )}
            {kind === "fact" && (
              <>
                <label className="block">
                  <span className="mb-1 block text-mute">{S.field}</span>
                  <select value={fld} onChange={(e) => { setFld(e.target.value); setValue(""); }} className={field}>
                    <option value="height">{S.height}</option>
                    <option value="reach">{S.reach}</option>
                    <option value="country">{S.country}</option>
                    <option value="dob">{S.dob}</option>
                    <option value="stance">{S.stance}</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-mute">{S.newValue}</span>
                  {fld === "stance" ? (
                    <select value={value} onChange={(e) => setValue(e.target.value)} className={field} required>
                      <option value="" />
                      {["Orthodox", "Southpaw", "Switch"].map((v) => <option key={v} value={v}>{stance(v)}</option>)}
                    </select>
                  ) : (
                    <input value={value} onChange={(e) => setValue(e.target.value)} required className={field} type={fld === "dob" ? "date" : "text"} inputMode={fld === "height" || fld === "reach" ? "numeric" : undefined} maxLength={12} placeholder={fld === "country" ? "AU" : undefined} />
                  )}
                </label>
              </>
            )}
            {kind === "bout" && (
              <>
                <label className="block"><span className="mb-1 block text-mute">{S.opponent}</span><input value={opponent} onChange={(e) => setOpponent(e.target.value)} required maxLength={80} className={field} /></label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block"><span className="mb-1 block text-mute">{S.fightDate}</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} required className={field} /></label>
                  <label className="block"><span className="mb-1 block text-mute">{S.result}</span>
                    <select value={result} onChange={(e) => setResult(e.target.value)} className={field}><option value="win">{S.win}</option><option value="loss">{S.loss}</option><option value="draw">{S.draw}</option></select>
                  </label>
                </div>
                <label className="block"><span className="mb-1 block text-mute">{S.method}</span><input value={method} onChange={(e) => setMethod(e.target.value)} maxLength={40} placeholder="KO, UD, SD…" className={field} /></label>
              </>
            )}
            {kind === "fighter" && (
              <label className="block"><span className="mb-1 block text-mute">{S.boxerName}</span><input value={bname} onChange={(e) => setBname(e.target.value)} required maxLength={80} className={field} /></label>
            )}
            {kind === "photo" ? (
              <label className="block">
                <span className="mb-1 block text-mute">{S.commons}</span>
                <input value={file} onChange={(e) => setFile(e.target.value)} required inputMode="url" placeholder="https://commons.wikimedia.org/wiki/File:…" className={field} />
                <span className="mt-1 block text-xs text-mute">{S.commonsHint}</span>
              </label>
            ) : (
              <label className="block">
                <span className="mb-1 block text-mute">{S.source}</span>
                <input value={source} onChange={(e) => setSource(e.target.value)} required inputMode="url" placeholder="https://…" className={field} />
                <span className="mt-1 block text-xs text-mute">{S.sourceHint}</span>
              </label>
            )}
            {bad && <p className="text-blood" role="alert">{kind === "photo" ? S.invalidPhoto : S.invalid}</p>}
            {state === "error" && <p className="text-blood" role="alert">{S.error}</p>}
            <button type="submit" disabled={state === "sending"} className="w-full rounded-lg bg-canvas px-4 py-2.5 font-semibold text-ink hover:bg-white disabled:opacity-60">{state === "sending" ? t.account.sending : S.send}</button>
            <p className="text-xs text-mute">{S.terms}</p>
          </form>
        )}
      </div>
    </div>
  );
}
