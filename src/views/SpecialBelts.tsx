import Link from "next/link";
import type { Metadata } from "next";
import { asset, flag, methodLabel } from "@/components/ui";
import { getFighter } from "@/lib/data";
import { getSpecialBelts, type BeltWinner } from "@/lib/special";
import { SPECIAL_BELTS_SOURCE } from "@/data/special-belts";
import { BELT_STORIES } from "@/data/special-belt-stories";
import { alternates, fmt, i18n, type Locale } from "@/i18n";

export function specialBeltsMeta(locale: Locale): Metadata {
  const { t } = i18n(locale);
  return {
    title: t.special.title,
    description: t.special.metaDesc,
    alternates: alternates(locale, "/special-belts/"),
  };
}

function Winner({ w, locale }: { w: BeltWinner; locale: Locale }) {
  const { t, href } = i18n(locale);
  const f = w.slug ? getFighter(w.slug) : null;
  const name = f ? (
    <Link
      href={href(`/fighters/${f.slug}`)}
      className="font-semibold hover:text-gold"
    >
      {f.country && flag(f.country)} {f.name}
    </Link>
  ) : (
    <span className="font-semibold">{w.name}</span>
  );
  const b = w.bout;
  return (
    <div className="flex items-center gap-3">
      {f?.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={asset(f.image.src)}
          alt=""
          loading="lazy"
          className="h-11 w-11 shrink-0 rounded-full object-cover object-top"
        />
      ) : (
        <span className="h-11 w-11 shrink-0 rounded-full bg-ink" />
      )}
      <div className="min-w-0 text-sm">
        <div className="truncate">{name}</div>
        {b ? (
          <div className="truncate text-xs text-mute">
            <span
              className={
                b.result === "W"
                  ? "text-emerald-400"
                  : b.result === "L"
                    ? "text-red-400"
                    : "text-amber-300"
              }
            >
              {t.fighter.auto.results[b.result] ?? b.result}
            </span>{" "}
            {methodLabel(b.method, b.round)} {t.special.vs}{" "}
            {b.opponent.slug ? (
              <Link
                href={href(`/fighters/${b.opponent.slug}`)}
                className="text-white/80 hover:text-gold"
              >
                {b.opponent.name}
              </Link>
            ) : (
              <span className="text-white/80">{b.opponent.name}</span>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function SpecialBelts({ locale }: { locale: Locale }) {
  const { t, date } = i18n(locale);
  const belts = getSpecialBelts();
  const fights = belts.filter((b) => b.kind === "fight");
  const honours = belts.filter((b) => b.kind === "honour");
  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-5xl uppercase md:text-6xl">
          {t.special.title}
        </h1>
        <p className="mt-2 max-w-3xl text-mute">{t.special.intro}</p>
        <p className="mt-2 text-xs text-mute">
          {fmt(t.special.count, { n: fights.length })} · {t.special.photoNote}
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {fights.map((b) => {
          const where = b.winners.find((w) => w.bout)?.bout;
          const st = BELT_STORIES[b.name];
          return (
            <article
              key={b.name}
              className="flex flex-col overflow-hidden rounded-2xl border border-line bg-panel"
            >
              {st?.photo ? (
                <figure className="relative bg-black">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset(st.photo)}
                    alt={`WBC ${b.name}`}
                    loading="lazy"
                    className="h-48 w-full object-contain"
                  />
                  <figcaption className="absolute bottom-1 right-2 rounded bg-black/60 px-1 text-[10px] text-white/70">
                    {t.special.photoCredit}
                  </figcaption>
                  <div className="absolute left-3 top-3 rounded-md bg-black/70 px-2 py-0.5 font-display text-lg uppercase leading-tight text-amber-300">
                    {b.name}
                  </div>
                </figure>
              ) : (
                <div className="relative flex h-28 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#1f7a46,#0b3a22_70%)] px-4">
                  <div
                    aria-hidden
                    className="absolute inset-x-0 top-1/2 h-10 -translate-y-1/2 bg-black/25"
                  />
                  <div className="relative rounded-full border-2 border-amber-300/80 bg-gradient-to-b from-amber-200 to-amber-500 px-5 py-2 text-center shadow-lg">
                    <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-emerald-950">
                      WBC
                    </div>
                    <div className="max-w-[16rem] truncate font-display text-xl uppercase leading-tight text-emerald-950">
                      {b.name}
                    </div>
                  </div>
                </div>
              )}
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="text-xs text-mute">
                  {date(b.date)}
                  {where && (
                    <>
                      {" "}
                      · {where.country && flag(where.country)} {where.location}
                    </>
                  )}
                </div>
                <div className="space-y-2">
                  {b.winners.map((w) => (
                    <Winner key={w.name} w={w} locale={locale} />
                  ))}
                </div>
                {b.winners.every((w) => !w.bout) && (
                  <p className="text-xs text-mute">{t.special.exhibition}</p>
                )}
                {st && (
                  <p
                    className="text-sm leading-relaxed text-white/85"
                    lang={locale}
                  >
                    {st.story[locale]}
                  </p>
                )}
                {st && (
                  <a
                    href={st.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto text-xs font-semibold text-gold hover:underline"
                  >
                    {t.special.readMore}
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <section className="rounded-2xl border border-line bg-panel p-5">
        <h2 className="font-display text-2xl uppercase">{t.special.honour}</h2>
        <p className="text-sm text-mute">{t.special.honourIntro}</p>
        <ul className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          {honours.map((b) => (
            <li key={b.name}>
              <span className="font-semibold">{b.name}</span>{" "}
              <span className="text-mute">
                · {b.recipients.join(", ")} · {date(b.date)}
              </span>
              {BELT_STORIES[b.name] && (
                <p className="text-xs text-mute" lang={locale}>
                  {BELT_STORIES[b.name].story[locale]}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <p className="text-xs text-mute">
        <a
          href={SPECIAL_BELTS_SOURCE}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-white"
        >
          {t.special.source}
        </a>
      </p>
    </div>
  );
}
