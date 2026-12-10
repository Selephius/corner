"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_META, DEFAULT_LOCALE, isLocale, localePath, stripLocale, type Locale } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const KEY = "corner-locale";

function Flag({ code }: { code: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${BASE}/flags/${code}.svg`} alt="" width={20} height={14} className="h-3.5 w-5 shrink-0 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(255,255,255,0.15)]" />;
}

/** Full page URL of the current page in another language (keeps ?query and #hash). */
function urlFor(target: Locale, pathname: string) {
  const path = localePath(target, stripLocale(pathname));
  return `${BASE}${path.endsWith("/") ? path : path + "/"}${window.location.search}${window.location.hash}`;
}

/** Language picker (flag + native name), top right of the header. */
export function LanguageSwitcher() {
  const { locale, t } = useI18n();
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // First visit on an English page: follow the browser language once, if we have it.
  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) || locale !== DEFAULT_LOCALE) return;
      localStorage.setItem(KEY, locale);
      const wanted = (navigator.languages ?? [navigator.language]).map((l) => l.slice(0, 2).toLowerCase()).find((l) => isLocale(l));
      if (wanted && wanted !== DEFAULT_LOCALE && isLocale(wanted)) window.location.replace(urlFor(wanted, pathname));
    } catch {
      /* storage blocked: stay on English */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const choose = (l: Locale) => {
    try {
      localStorage.setItem(KEY, l);
    } catch {}
    setOpen(false);
    if (l !== locale) window.location.assign(urlFor(l, pathname));
  };

  const cur = LOCALE_META[locale];
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.meta.language}: ${cur.name}`}
        className="flex items-center gap-2 rounded-lg border border-line bg-panel px-2.5 py-2 text-sm text-mute hover:border-mute hover:text-white sm:py-1.5"
      >
        <Flag code={cur.flag} />
        <span className="hidden md:inline">{cur.name}</span>
        <span className="font-semibold uppercase md:hidden">{locale}</span>
        <svg aria-hidden viewBox="0 0 12 12" className={`h-3 w-3 fill-current transition ${open ? "rotate-180" : ""}`}><path d="M2 4l4 4 4-4z" /></svg>
      </button>
      {open && (
        <ul role="listbox" aria-label={t.meta.language} className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-xl border border-line bg-panel py-1 shadow-2xl">
          {LOCALES.map((l) => (
            <li key={l} role="option" aria-selected={l === locale}>
              <button
                type="button"
                lang={l}
                onClick={() => choose(l)}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-panel-2 ${l === locale ? "font-semibold text-white" : "text-zinc-300"}`}
              >
                <Flag code={LOCALE_META[l].flag} />
                <span className="flex-1">{LOCALE_META[l].name}</span>
                {l === locale && <span className="text-blood">✓</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
