import { boutNote, titleName, tvName } from "@/lib/notes";
import { surname } from "@/components/Prediction";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { RatingChart } from "@/components/RatingChart";
import { RecordTable, type RecordRow } from "@/components/RecordTable";
import {
  Belts,
  RegionalBadges,
  Card,
  FormDots,
  Silhouette,
  asset,
  flag,
  methodLabel,
} from "@/components/ui";
import { SITE_URL } from "@/lib/site";
import {
  getFighter,
  getFighters,
  getRankings,
  type BoutView,
} from "@/lib/data";
import { LOCALE_META, alternates, fmt, i18n, localePath, type I18n, type Locale } from "@/i18n";
import { storyFor } from "@/lib/stories";
import { getUpcoming } from "@/lib/upcoming";
import { DateBadge, FightLine } from "@/components/FightCard";
import { WatchButton } from "@/components/Account";
import { SuggestButton } from "@/components/Suggest";
import { ShareButton } from "@/components/ShareButton";
import { place } from "@/lib/places";
import { HidePast } from "@/components/HidePast";

export const fighterParams = () => getFighters().map((f) => ({ slug: f.slug }));

export function fighterMeta(locale: Locale, slug: string): Metadata {
  const f = getFighter(slug);
  if (!f) return {};
  const { t, div } = i18n(locale);
  const [w, l, d] = f.record;
  const title = fmt(t.fighter.metaTitle, { name: f.name });
  const description =
    `${fmt(t.fighter.metaDesc, { name: f.name, record: `${w}-${l}-${d}`, div: div(f.division) })} ${(storyFor(locale, f.slug)?.story ?? f.story)[0]?.slice(0, 140) ?? ""}`.trim();
  const alt = `${f.name} · ${w}-${l}-${d}`;
  // one share card per fighter (with the licensed photo when there is one), shared by all languages
  const image = { url: `/og/${f.slug}.png`, width: 1200, height: 630, alt };
  const [firstName, ...rest] = f.name.split(" ");
  return {
    title,
    description,
    alternates: alternates(locale, `/fighters/${f.slug}/`),
    openGraph: {
      siteName: "CORNER.",
      type: "profile",
      url: localePath(locale, `/fighters/${f.slug}/`),
      locale: LOCALE_META[locale].intl.replace("-", "_"),
      title,
      description,
      images: [image],
      firstName,
      lastName: rest.join(" ") || undefined,
    },
    twitter: { card: "summary_large_image", title, description, images: [{ url: image.url, alt }] },
  };
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    // tale of the tape: each measurement under a heavy rule, like the cards shown before a fight
    <div className="border-t-2 border-canvas/70 pt-2">
      <div className="text-xs text-mute">
        {label}
      </div>
      <div className="mt-1 font-display text-2xl tabular">{value}</div>
    </div>
  );
}

function Opp({ b, href }: { b: BoutView; href: I18n["href"] }) {
  const o = b.opponent;
  if (o.slug)
    return (
      <Link
        href={href(`/fighters/${o.slug}`)}
        className="font-semibold hover:text-blood"
      >
        {o.name}
      </Link>
    );
  return o.wikiUrl ? (
    <a
      href={o.wikiUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="hover:text-white"
      title="Wikipedia"
    >
      {o.name} <span className="text-[10px] text-mute">↗</span>
    </a>
  ) : (
    <span>{o.name}</span>
  );
}

const toRecordRows = (bouts: BoutView[], locale: Locale): RecordRow[] =>
  bouts.map((b) => ({
    n: b.no,
    r: b.result,
    o: b.opponent.slug,
    on: b.opponent.name,
    ow: b.opponent.slug ? null : b.opponent.wikiUrl,
    m: b.method,
    rd: b.round,
    rs: b.rounds,
    d: b.date,
    c: b.country,
    l: place(b.location, locale) || null,
    x: boutNote(b.notes, locale) || null,
    t: b.titleFight,
    dl: Math.round((b.ratingAfter - b.ratingBefore) * 10) / 10,
  }));

export default function Fighter({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const f = getFighter(slug);
  if (!f) notFound();
  const { t, href, date, div, plural, status, stance } = i18n(locale);
  const next = getUpcoming()
    .flatMap((e) => e.bouts.map((b) => ({ e, b })))
    .find(({ b }) => b.a.fighter?.slug === f.slug || b.b.fighter?.slug === f.slug);
  const divRank =
    f.status === "Active"
      ? getRankings(f.division).find((r) => r.fighter.slug === f.slug)?.rank
      : undefined;
  const p4pRank =
    f.sex === "M" && f.status === "Active"
      ? getRankings("p4p").find((r) => r.fighter.slug === f.slug)?.rank
      : undefined;
  const [w, l, d, ko] = f.record;
  const worldTitleFights = f.bouts.filter((b) => b.titleFight);
  const cm = (n: number | null) => (n ? fmt(t.common.cm, { n }) : "—");
  const found = storyFor(locale, f.slug);
  const story = found?.story ?? f.story;
  const storyUrl = found?.url ?? f.wikiUrl;
  const local = found ? found.local : locale === "en";
  // Short Wikipedia articles: round the story off with a career summary from our own data,
  // so every profile's story box holds a similar amount of text.
  const summary: string[] = [];
  // Not in the page's language: lead with the summary from our own data (always in the page's language)
  // and keep the English Wikipedia text one tap away.
  if ((!local || story.join(" ").length < 1500) && f.bouts.length) {
    const A = t.fighter.auto;
    const byDate = [...f.bouts].sort((a, b) => a.date.localeCompare(b.date));
    const oldest = byDate[0];
    const last = byDate[byDate.length - 1];
    const best = f.bigWins[0];
    summary.push(
      fmt(A.record, {
        name: f.name,
        w,
        l,
        d,
        ko,
        n: f.bouts.length,
        from: oldest.date.slice(0, 4),
        to: last.date.slice(0, 4),
      }),
    );
    if (f.titlesWon.length)
      summary.push(
        fmt(A.titles, {
          n: f.titlesWon.length,
          years: [...new Set(f.titlesWon.map((x) => x.date.slice(0, 4)))].sort().join(", "),
        }),
      );
    if (best)
      summary.push(
        fmt(A.best, {
          opp: best.opponent.name,
          method: methodLabel(best.method, best.round),
          date: date(best.date),
          rating: Math.round(best.opponent.rating),
        }),
      );
    summary.push(
      fmt(A.last, {
        opp: last.opponent.name,
        date: date(last.date),
        result: A.results[last.result] ?? last.result,
      }),
    );
    summary.push(
      fmt(A.rating, {
        peak: Math.round(f.peak.rating),
        year: f.peak.date.slice(0, 4),
        rating: Math.round(f.rating),
      }),
    );
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: f.name,
    ...(f.nick ? { alternateName: f.nick } : {}),
    ...(f.dob ? { birthDate: f.dob } : {}),
    ...(f.country
      ? { nationality: { "@type": "Country", name: f.country } }
      : {}),
    ...(f.height
      ? {
          height: {
            "@type": "QuantitativeValue",
            value: f.height,
            unitCode: "CMT",
          },
        }
      : {}),
    jobTitle: "Professional boxer",
    description: `${f.name}: ${w}-${l}-${d} (${ko} KO), ${div(f.division)}.`,
    url: `${SITE_URL}${href(`/fighters/${f.slug}/`)}`,
    ...(f.wikiUrl ? { sameAs: [f.wikiUrl] } : {}),
    ...(f.image ? { image: SITE_URL + f.image.src } : {}),
  };

  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <section className="relative">
        <div className="flex flex-col gap-6 md:flex-row md:items-end">
          {f.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={asset(f.image.src)}
              alt={f.name}
              className="h-56 w-44 shrink-0 rounded-xl object-cover object-top md:h-64 md:w-52"
            />
          ) : (
            <Silhouette
              name={f.name}
              initials={f.name
                .split(" ")
                .map((x) => x[0])
                .slice(0, 2)
                .join("")}
              size={176}
              tall
              className="rounded-xl"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="text-sm text-mute">
              {f.country && flag(f.country)} {div(f.division)} ·{" "}
              {status(f.status)}
              {f.legend && (
                <Link
                  href={href("/legends")}
                  className="ml-2 rounded border border-gold/60 bg-gold/10 px-1.5 py-0.5 text-[10px] font-bold text-gold"
                >
                  {t.fighter.legend}
                </Link>
              )}
            </div>
            <h1 className="font-display text-5xl uppercase leading-none md:text-6xl">
              {f.name}
            </h1>
            {f.nick && <div className="mt-1 text-lg text-mute">“{f.nick}”</div>}
            <div className="mt-3 flex flex-wrap gap-2"><WatchButton slug={f.slug} /><ShareButton title={f.name} /><SuggestButton slug={f.slug} name={f.name} hasPhoto={!!f.image} /></div>
            {f.description && locale === "en" && (
              <div className="mt-1 text-sm text-mute">{f.description}</div>
            )}
            <div className="mt-3">
              <Belts
                titles={f.titles}
                size="md"
                long={t.common.championOf}
                undisputed={t.common.undisputed}
              />
              {f.regional.length > 0 && (
                <span className={f.titles.length ? "ml-1.5" : undefined}>
                  <RegionalBadges codes={f.regional} labels={t.orgs.regional.long} size="md" />
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-6 md:text-right">
            {f.legend ? (
              <div>
                <div className="text-xs text-mute">
                  {t.fighter.peak}
                </div>
                <div className="font-display text-5xl text-gold tabular">
                  {Math.round(f.peak.rating)}
                </div>
                <div className="text-xs text-mute">{date(f.peak.date)}</div>
              </div>
            ) : null}
            <div className={f.legend ? "hidden" : undefined}>
              <div className="text-xs text-mute">
                {t.fighter.rating}
              </div>
              <div className="font-display text-5xl text-blood tabular">
                {Math.round(f.rating)}
              </div>
            </div>
            <div className={f.legend ? "hidden" : undefined}>
              <div className="text-xs text-mute">
                {t.fighter.rank}
              </div>
              <div className="font-display text-5xl tabular">
                {divRank ? `#${divRank}` : "—"}
              </div>
              {p4pRank && (
                <div className="text-xs text-mute">
                  {fmt(t.fighter.p4pRank, { n: p4pRank })}
                </div>
              )}
            </div>
          </div>
        </div>
        {f.image && (
          // the licence asks for author and licence; they stay one click away instead of filling a line
          <details className="group py-1.5 text-right text-[10px] text-mute">
            <summary className="cursor-pointer list-none hover:text-white">{t.fighter.photoSource} ⓘ</summary>
            <span className="mt-1 block">
              <a href={f.image.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
                {f.image.author}
              </a>
              ,{" "}
              {f.image.licenseUrl ? (
                <a href={f.image.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
                  {f.image.license}
                </a>
              ) : (
                f.image.license
              )}
              , {t.fighter.viaCommons}
            </span>
          </details>
        )}
      </section>

      <div className="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-4 lg:grid-cols-8">
        <Stat
          label={t.fighter.record}
          value={`${w}-${l}-${d}${f.nc ? ` (${f.nc} NC)` : ""}`}
        />
        <Stat label={t.fighter.koWins} value={`${ko} (${f.koPct}%)`} />
        {f.legend ? (
          <Stat
            label={t.fighter.career}
            value={
              <span className="text-base">
                {f.career.from?.slice(0, 4)}–{f.career.to?.slice(0, 4)}
              </span>
            }
          />
        ) : (
          <Stat label={t.fighter.age} value={f.age ?? "—"} />
        )}
        <Stat
          label={t.fighter.stance}
          value={<span className="text-base">{stance(f.stance)}</span>}
        />
        <Stat label={t.fighter.height} value={cm(f.height)} />
        <Stat label={t.fighter.reach} value={cm(f.reach)} />
        <Stat label={t.fighter.titleFights} value={worldTitleFights.length} />
        <Stat
          label={t.fighter.lastFight}
          value={<span className="text-base">{date(f.lastFight)}</span>}
        />
      </div>

      {next && (
        <div data-fight-date={next.e.date}>
          <HidePast />
          <Card title={t.fighter.nextFight} href={href("/upcoming")} more={t.common.viewAll}>
            <div className="flex items-center gap-3 px-4 pt-4 sm:px-5">
              <DateBadge iso={next.e.date} locale={locale} />
              <div className="min-w-0 text-sm">
                <div className="truncate font-semibold">{place(next.e.place, locale)}</div>
                {next.e.tv && <div className="text-xs text-mute">{tvName(next.e.tv, locale)}</div>}
              </div>
            </div>
            <FightLine b={next.b} locale={locale} big date={next.e.date} />
          </Card>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        {/* no bouts on record (hand-kept profile): a flat line would say nothing */}
        {f.bouts.length > 0 && (
        <Card title={t.fighter.history}>
            <div className="p-4">
              <RatingChart
                series={[{ name: f.name, color: "#e0313b", points: f.history }]}
              />
            </div>
          </Card>
        )}
        {f.bouts.length > 0 && (
        <Card title={t.fighter.last5}>
          <div className="p-5">
            <FormDots form={f.form} />
            <ul className="mt-4 space-y-2 text-sm">
              {f.bouts.slice(0, 5).map((b) => (
                <li key={b.id} className="flex justify-between gap-3">
                  <span className="truncate">
                    <FormDots form={[b.result]} /> <Opp b={b} href={href} />
                  </span>
                  <span className="shrink-0 text-mute">{date(b.date)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
        )}
      </div>

      {(f.bigWins.length > 0 || f.titlesWon.length > 0) && (
        <div className="grid gap-8 lg:grid-cols-2">
          {f.bigWins.length > 0 && (
            <Card title={t.fighter.bigWins}>
              <ol className="divide-y divide-line">
                {f.bigWins.map((b, i) => (
                  <li key={b.id} className="flex items-center gap-4 px-5 py-3">
                    <span className="font-display text-2xl text-mute tabular">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">
                        <Opp b={b} href={href} />{" "}
                        {b.titleFight && (
                          <span
                            className="text-gold"
                            title={t.fighter.worldTitleFight}
                          >
                            ★
                          </span>
                        )}
                      </div>
                      <div className="truncate text-xs text-mute">
                        {methodLabel(b.method)}
                        {b.round ? ` R${b.round}` : ""} · {date(b.date)}
                        {b.notes ? ` · ${boutNote(b.notes, locale)}` : ""}
                      </div>
                    </div>
                    <span className="shrink-0 text-right text-xs text-mute">
                      {t.fighter.oppRating}
                      <br />
                      <span className="font-display text-lg text-white tabular">
                        {Math.round(b.opponent.rating)}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
          )}
          {f.titlesWon.length > 0 && (
            <Card title={fmt(t.fighter.titlesWon, { n: f.titlesWon.length })}>
              <ul className="divide-y divide-line">
                {f.titlesWon.map((x) => (
                  <li
                    key={x.date + x.title}
                    className="flex items-start gap-4 px-5 py-3"
                  >
                    <span className="mt-0.5 shrink-0 font-display text-lg text-gold tabular">
                      {x.date.slice(0, 4)}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold">{titleName(x.title, locale)}</div>
                      <div className="text-xs text-mute">
                        {t.common.vs} {x.opponent}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      {(story.length > 0 || summary.length > 0) && (
        <Card title={t.fighter.story}>
          {(() => {
            const P = ({ x }: { x: { p: string; lang: string } }) => <p lang={x.lang}>{x.p}</p>;
            const box = "max-w-3xl space-y-4 px-4 py-3 text-[15px] leading-relaxed text-zinc-300 sm:px-5 sm:text-base";
            const more = "cursor-pointer list-none text-sm font-semibold text-white hover:text-blood group-open:hidden";
            if (!local && summary.length) {
              // summary in the page's language, the English article behind a toggle
              return (
                <div className={box}>
                  {/* career, then the CORNER. view of it */}
                  <p lang={locale}>{summary.slice(0, f.titlesWon.length ? 2 : 1).join(" ")}</p>
                  <p lang={locale}>{summary.slice(f.titlesWon.length ? 2 : 1).join(" ")}</p>
                  {story.length > 0 && (
                    <details className="group space-y-4">
                      <summary className={more}>{t.fighter.storyEnglish} ▾</summary>
                      {story.map((p, i) => <P key={i} x={{ p, lang: "en" }} />)}
                    </details>
                  )}
                </div>
              );
            }
            // first two paragraphs up front, the rest behind "Read more" so the page stays short
            const paras = [
              ...story.map((p) => ({ p, lang: local ? locale : "en" })),
              ...(summary.length ? [{ p: summary.join(" "), lang: locale }] : []),
            ];
            const head = paras.slice(0, 2);
            const tail = paras.slice(2);
            return (
              <div className={box}>
                {head.map((x, i) => <P key={i} x={x} />)}
                {tail.length > 0 && (
                  <details className="group space-y-4">
                    <summary className={more}>
                      {t.fighter.readMore} ▾
                    </summary>
                    {tail.map((x, i) => <P key={i} x={x} />)}
                  </details>
                )}
              </div>
            );
          })()}
          <p className="flex flex-wrap justify-between gap-2 px-4 pb-3 text-[11px] text-mute sm:px-5">
            <span>{local || summary.length ? "" : t.fighter.storyLang}</span>
            {storyUrl && (
              <a
                href={storyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
                title="Wikipedia, CC BY-SA 4.0"
              >
                {t.fighter.source}
              </a>
            )}
          </p>
        </Card>
      )}

      <Card title={plural(t.fighter.proRecord, f.bouts.length)}>
        {f.bouts.length === 0 ? (
          <p className="px-5 py-6 text-sm text-mute">{t.fighter.noBouts}</p>
        ) : (
          <RecordTable rows={toRecordRows(f.bouts, locale)} />
        )}
        <p className="border-t border-line px-5 py-2 text-[11px] text-mute">
          {f.wikiUrl ? (
            <>
              {fmt(t.fighter.recordNote, { wiki: "Wikipedia" })}
              {locale !== "en" ? ` ${t.fighter.titleNotesNote}` : ""}
            </>
          ) : (
            t.fighter.recordNoteManual /* hand-kept record (src/data/manualFighters.ts) */
          )}
        </p>
      </Card>

      <div>
        <Link
          href={href(`/compare?a=${f.slug}`)}
          className="inline-block rounded-lg bg-canvas px-5 py-2.5 text-sm font-bold text-ink hover:bg-white"
        >
          {fmt(t.fighter.compare, { name: surname(f.name) })}
        </Link>
      </div>
    </div>
  );
}
