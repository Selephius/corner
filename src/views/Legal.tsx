import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { CONTACT_URL, LEGAL_UPDATED } from "@/lib/site";
import { alternates, fmt, i18n, rich, type Locale } from "@/i18n";

export type LegalPage = "privacy" | "terms" | "contact";

export const legalMeta = (locale: Locale, page: LegalPage): Metadata => ({
  title: i18n(locale).t.legal[page].metaTitle,
  alternates: alternates(locale, `/${page}/`),
});

const H = ({ children }: { children: string }) => <h2 className="font-display text-2xl uppercase text-white">{children}</h2>;

/** Privacy, terms and contact: plain text pages in the style of the methodology page. */
export default function Legal({ locale, page }: { locale: Locale; page: LegalPage }) {
  const { t, date } = i18n(locale);
  const L = t.legal;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-5xl uppercase">{L[page].title}</h1>
      <Card>
        <div className="space-y-4 p-6 leading-relaxed text-zinc-300">
          <p>{L[page].intro}</p>
          {page === "contact" ? (
            <>
              <H>{L.contact.howH}</H>
              <p>{L.contact.how}</p>
              <p>
                <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className="inline-block rounded-lg bg-blood px-5 py-2.5 font-semibold text-white hover:bg-blood/85">
                  {L.contact.button}
                </a>
              </p>
              <H>{L.contact.tipsH}</H>
              <ul className="list-disc space-y-1 pl-5">
                {L.contact.tips.map((x) => <li key={x}>{x}</li>)}
              </ul>
              <H>{L.contact.photoH}</H>
              <p>{L.contact.photo}</p>
            </>
          ) : (
            <>
              {L[page].sections.map((s) => (
                <section key={s.h} className="space-y-2">
                  <H>{s.h}</H>
                  <p>{rich(s.p)}</p>
                </section>
              ))}
              <p className="pt-2 text-xs text-mute">{fmt(L.updated, { date: date(LEGAL_UPDATED) })}</p>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
