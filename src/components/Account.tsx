"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "@/components/Link";
import { percent, surname } from "@/components/Prediction";
import { useI18n, useLocale } from "@/i18n/client";
import { getSupabase, pickTotals, SESSION_KEY, type Totals } from "@/lib/supabase";
import { GOOGLE_SIGN_IN } from "@/lib/site";

type Side = "a" | "b";
interface Ctx {
  user: { id: string; email: string } | null;
  ready: boolean;
  watch: Set<string>;
  picks: Record<string, Side>;
  openSignIn: () => void;
  signOut: () => Promise<void>;
  toggleWatch: (slug: string) => Promise<void>;
  setPick: (key: string, side: Side) => Promise<void>;
}
const Account = createContext<Ctx | null>(null);
export const useAccount = () => useContext(Account);

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Anonymous visitors never load the library: it starts only with a stored session, a sign-in link or a click. */
const returningVisitor = () => {
  try {
    return !!localStorage.getItem(SESSION_KEY) || /access_token=|[?&]code=|error_description=/.test(location.hash + location.search);
  } catch {
    return false;
  }
};

export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Ctx["user"]>(null);
  const [ready, setReady] = useState(false);
  const [watch, setWatch] = useState<Set<string>>(new Set());
  const [picks, setPicks] = useState<Record<string, Side>>({});
  const [dialog, setDialog] = useState(false);
  const attached = useRef(false);
  // the language the sign-in e-mails go out in: kept in the account and set to the language the site is shown in
  const locale = useLocale();
  const mailLang = useRef<string | undefined>(undefined);

  const attach = useCallback(async () => {
    const sb = await getSupabase();
    if (!attached.current) {
      attached.current = true;
      sb.auth.onAuthStateChange((_e, s) => {
        mailLang.current = s?.user?.user_metadata?.lang;
        setUser(s?.user ? { id: s.user.id, email: s.user.email ?? "" } : null);
      });
    }
    return sb;
  }, []);

  useEffect(() => {
    if (!returningVisitor()) return setReady(true);
    attach()
      .then(async (sb) => {
        const { data } = await sb.auth.getSession();
        mailLang.current = data.session?.user?.user_metadata?.lang;
        setUser(data.session?.user ? { id: data.session.user.id, email: data.session.user.email ?? "" } : null);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, [attach]);

  // the user's own lists, whenever somebody is signed in
  const uid = user?.id;
  useEffect(() => {
    if (!uid) {
      setWatch(new Set());
      setPicks({});
      return;
    }
    let live = true;
    getSupabase().then(async (sb) => {
      if (mailLang.current !== locale) {
        mailLang.current = locale;
        sb.auth.updateUser({ data: { lang: locale } }).catch(() => {});
      }
      const [w, p] = await Promise.all([sb.from("watchlist").select("fighter_slug"), sb.from("picks").select("fight_key, side")]);
      if (!live) return;
      setWatch(new Set((w.data ?? []).map((x) => x.fighter_slug as string)));
      setPicks(Object.fromEntries((p.data ?? []).map((x) => [x.fight_key as string, x.side as Side])));
    });
    return () => {
      live = false;
    };
  }, [uid, locale]);

  const openSignIn = useCallback(() => setDialog(true), []);
  const signOut = useCallback(async () => {
    const sb = await attach();
    await sb.auth.signOut();
    setUser(null);
  }, [attach]);

  const toggleWatch = useCallback(
    async (slug: string) => {
      if (!uid) return setDialog(true);
      const had = watch.has(slug);
      const next = new Set(watch);
      if (had) next.delete(slug);
      else next.add(slug);
      setWatch(next);
      const sb = await getSupabase();
      const { error } = had ? await sb.from("watchlist").delete().eq("fighter_slug", slug) : await sb.from("watchlist").insert({ fighter_slug: slug });
      if (error) setWatch(watch); // roll back
    },
    [uid, watch],
  );

  const setPick = useCallback(
    async (key: string, side: Side) => {
      if (!uid) return setDialog(true);
      const before = picks;
      setPicks({ ...picks, [key]: side });
      const sb = await getSupabase();
      const { error } = await sb.from("picks").upsert({ fight_key: key, side, updated_at: new Date().toISOString() }, { onConflict: "user_id,fight_key" });
      if (error) setPicks(before);
      else refreshTotals(key);
    },
    [uid, picks],
  );

  return (
    <Account.Provider value={{ user, ready, watch, picks, openSignIn, signOut, toggleWatch, setPick }}>
      {children}
      {dialog && <SignInDialog attach={attach} onClose={() => setDialog(false)} />}
    </Account.Provider>
  );
}

function SignInDialog({ attach, onClose }: { attach: () => ReturnType<typeof getSupabase>; onClose: () => void }) {
  const { t, locale } = useI18n();
  const A = t.account;
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [googleState, setGoogleState] = useState<"idle" | "going" | "error">("idle");
  const google = GOOGLE_SIGN_IN || /[?&]google=1/.test(location.search);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const sb = await attach();
      const { error } = await sb.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: `${location.origin}${location.pathname}`, data: { lang: locale } } });
      setState(error ? "error" : "sent");
    } catch {
      setState("error");
    }
  }

  // Google: leaves for Google's page and comes back signed in to the page it started from (the session is picked up on return)
  async function withGoogle() {
    setGoogleState("going");
    try {
      const sb = await attach();
      const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}${location.pathname}` } });
      if (error) setGoogleState("error");
    } catch {
      setGoogleState("error");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-24" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="signin-title" className="w-full max-w-sm rounded-xl border border-line bg-panel p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <h2 id="signin-title" className="font-display text-2xl uppercase">{A.dialogTitle}</h2>
          <button type="button" onClick={onClose} aria-label={A.close} className="-mr-1 -mt-1 px-2 text-xl leading-none text-mute hover:text-white">×</button>
        </div>
        {state === "sent" ? (
          <p className="mt-3 text-sm text-zinc-300" role="status">{A.sent}</p>
        ) : (
          <form onSubmit={send} className="mt-3 space-y-3">
            {google && (
              <>
                <button type="button" onClick={withGoogle} disabled={googleState === "going"} className="flex w-full items-center justify-center gap-3 rounded-lg border border-[#dadce0] bg-white px-4 py-2.5 font-semibold text-[#1f1f1f] hover:bg-[#f7f8f8] disabled:opacity-60">
                  <GoogleMark />
                  {A.google}
                </button>
                {googleState === "error" && <p className="text-sm text-blood" role="alert">{A.googleError}</p>}
                <div className="flex items-center gap-3 text-xs text-mute" aria-hidden>
                  <span className="h-px flex-1 bg-line" />
                  {A.orEmail}
                  <span className="h-px flex-1 bg-line" />
                </div>
              </>
            )}
            <p className="text-sm text-mute">{A.dialogText}</p>
            <label className="block text-sm">
              <span className="sr-only">{A.email}</span>
              <input
                type="email" required autoFocus autoComplete="email" inputMode="email" placeholder={A.email}
                value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-base text-white placeholder:text-mute focus:border-canvas focus:outline-none"
              />
            </label>
            <button type="submit" disabled={state === "sending"} className="w-full rounded-lg bg-canvas px-4 py-2.5 font-semibold text-ink hover:bg-white disabled:opacity-60">
              {state === "sending" ? A.sending : A.send}
            </button>
            {state === "error" && <p className="text-sm text-blood" role="alert">{A.error}</p>}
            <p className="text-xs text-mute">{A.privacyNote}</p>
          </form>
        )}
      </div>
    </div>
  );
}

/** Google's "G" mark, as its sign-in button guidelines ask. */
function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" width="18" height="18">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/** Person icon in the header: sign in, or a small menu when signed in. */
export function AccountButton() {
  const { t, href } = useI18n();
  const acc = useAccount();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  if (!acc) return null;
  const A = t.account;
  const icon = (
    <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" /></svg>
  );
  const btn = "flex items-center gap-2 rounded-lg border border-line bg-panel px-2.5 py-2 text-sm text-mute hover:border-mute hover:text-white sm:py-1.5";
  if (!acc.user)
    return (
      <button type="button" onClick={acc.openSignIn} aria-label={A.signIn} className={btn}>
        {icon}
        <span className="hidden lg:inline">{A.signIn}</span>
      </button>
    );
  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} aria-label={A.menu} className="flex h-9 w-9 items-center justify-center rounded-full border border-mute bg-panel-2 font-display text-lg text-canvas hover:border-canvas sm:h-8 sm:w-8">
        {(acc.user.email[0] ?? "?").toUpperCase()}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-panel py-1 text-sm shadow-2xl">
          <div className="truncate border-b border-line px-4 py-2 text-xs text-mute">{acc.user.email}</div>
          <Link href={href("/account")} role="menuitem" onClick={() => setOpen(false)} className="block px-4 py-2.5 hover:bg-panel-2">{A.myList}</Link>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); acc.signOut(); }} className="block w-full px-4 py-2.5 text-left text-zinc-300 hover:bg-panel-2">{A.signOut}</button>
        </div>
      )}
    </div>
  );
}

/** "Follow" toggle on a fighter profile. */
export function WatchButton({ slug }: { slug: string }) {
  const { t } = useI18n();
  const acc = useAccount();
  if (!acc) return null;
  const on = acc.watch.has(slug);
  return (
    <button
      type="button" onClick={() => acc.toggleWatch(slug)} aria-pressed={on}
      aria-label={on ? `${t.account.unfollow}` : undefined}
      className={`group inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-semibold ${on ? "border-gold bg-gold/10 text-gold hover:border-blood hover:bg-blood/10 hover:text-blood focus-visible:border-blood focus-visible:text-blood" : "border-line text-zinc-300 hover:border-mute hover:text-white"}`}
    >
      {/* followed: a star that turns into a cross when the pointer is over it, with "Unfollow" instead of "Following" */}
      <svg aria-hidden viewBox="0 0 24 24" className={`h-4 w-4 stroke-current ${on ? "fill-current group-hover:hidden group-focus-visible:hidden" : "fill-none"}`} strokeWidth="1.8"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" strokeLinejoin="round" /></svg>
      {on && <svg aria-hidden viewBox="0 0 24 24" className="hidden h-4 w-4 fill-none stroke-current group-hover:block group-focus-visible:block" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>}
      {on ? (
        <>
          <span className="group-hover:hidden group-focus-visible:hidden">{t.account.following}</span>
          <span className="hidden group-hover:inline group-focus-visible:inline">{t.account.unfollow}</span>
        </>
      ) : (
        t.account.follow
      )}
    </button>
  );
}

// ───── public totals, fetched in one request per page
const totalsCache: Totals = {};
const asked = new Set<string>();
const listeners = new Set<() => void>();
let queue: string[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;

function flush() {
  const keys = queue;
  queue = [];
  timer = null;
  pickTotals(keys).then((res) => {
    for (const k of keys) totalsCache[k] = res[k] ?? { a: 0, b: 0 };
    listeners.forEach((l) => l());
  });
}
function requestTotals(key: string, force = false) {
  if (asked.has(key) && !force) return;
  asked.add(key);
  queue.push(key);
  timer ??= setTimeout(flush, 60);
}
function refreshTotals(key: string) {
  requestTotals(key, true);
}

/** "Who wins?" for a scheduled fight: two buttons and what fans picked so far. */
/** Fan totals are shown only once enough people have picked: "100 % (1)" says nothing. */
const MIN_FANS = 10;

/** Who wins? Full block on the featured poster; `compact` = one quiet row under the many cards of a list. */
export function PickBar({ fightKey, a, b, compact = false }: { fightKey: string; a: string; b: string; compact?: boolean }) {
  const { t, locale } = useI18n();
  const acc = useAccount();
  const [, tick] = useState(0);
  useEffect(() => {
    const l = () => tick((n) => n + 1);
    listeners.add(l);
    requestTotals(fightKey);
    return () => void listeners.delete(l);
  }, [fightKey]);
  if (!acc) return null;
  const mine = acc.picks[fightKey];
  const tot = totalsCache[fightKey];
  const n = tot ? tot.a + tot.b : 0;
  const pa = n ? Math.round((tot!.a / n) * 100) : 0;
  const names = { a: surname(a), b: surname(b) };
  const pct = (x: number) => percent(x, locale);
  const btn = (s: Side, tone: string) => (
    <button
      type="button" aria-pressed={mine === s} onClick={() => acc.setPick(fightKey, s)}
      className={`min-w-0 flex-1 truncate rounded-lg border px-3 py-1.5 text-sm font-semibold ${mine === s ? `${tone} text-white` : "border-line text-zinc-300 hover:border-mute hover:text-white"}`}
    >
      {names[s]}
    </button>
  );
  const fans = n >= MIN_FANS && (
    <div className={`${compact ? "" : "mt-2 "}text-xs text-mute tabular`}>
      {t.account.fans.replace("{a}", `${names.a} ${pct(pa)}`).replace("{b}", `${names.b} ${pct(100 - pa)}`).replace("{n}", String(n))}
    </div>
  );
  if (compact) {
    const small = (s: Side, tone: string) => (
      <button
        type="button" aria-pressed={mine === s} onClick={() => acc.setPick(fightKey, s)}
        className={`min-w-0 max-w-32 flex-1 truncate rounded-md border px-2 py-1 text-xs font-semibold ${mine === s ? `${tone} text-white` : "border-line text-zinc-300 hover:border-mute hover:text-white"}`}
      >
        {names[s]}
      </button>
    );
    return (
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-xs text-mute">{t.account.pickShort}</span>
        <div className="flex min-w-0 flex-1 gap-1.5">
          {small("a", "border-blood bg-blood/25")}
          {small("b", "border-corner-blue bg-corner-blue/25")}
        </div>
        {fans}
      </div>
    );
  }
  return (
    <div className="mt-3 border-t border-line pt-3">
      <div className="mb-1.5 text-xs text-mute">{t.account.pickTitle}</div>
      <div className="flex gap-2">
        {btn("a", "border-blood bg-blood/25")}
        {btn("b", "border-corner-blue bg-corner-blue/25")}
      </div>
      {fans}
    </div>
  );
}
