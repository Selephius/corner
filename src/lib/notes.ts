// Bout notes and title names come from English Wikipedia ("Retained WBO cruiserweight title").
// Most follow a few fixed shapes; those are rebuilt in the page's language, anything else stays as written.
import { divName, getDict, type Locale } from "@/i18n";

const DIV_ALIASES: Record<string, string> = {
  "mini flyweight": "minimumweight", strawweight: "minimumweight", "minimum weight": "minimumweight",
  "junior flyweight": "light-flyweight", "light flyweight": "light-flyweight",
  "junior bantamweight": "super-flyweight", "super flyweight": "super-flyweight",
  "junior featherweight": "super-bantamweight", "super bantamweight": "super-bantamweight",
  "junior lightweight": "super-featherweight", "super featherweight": "super-featherweight",
  "junior welterweight": "super-lightweight", "light welterweight": "super-lightweight", "super lightweight": "super-lightweight",
  "junior middleweight": "super-welterweight", "light middleweight": "super-welterweight", "super welterweight": "super-welterweight",
  "super middleweight": "super-middleweight", "light heavyweight": "light-heavyweight", "junior heavyweight": "cruiserweight",
};
const BASE = ["flyweight", "bantamweight", "featherweight", "lightweight", "welterweight", "middleweight", "cruiserweight", "heavyweight", "minimumweight"];

function division(text: string) {
  const s = text.toLowerCase().replace(/-/g, " ").replace(/\b(female|women's|women)\s+/g, "").trim();
  return DIV_ALIASES[s] ?? (BASE.includes(s) ? s : null);
}

// world and well-known bodies: acronyms, "The Ring", WBA (Super) / (Regular) / (Unified)
const NAMED = "Gold|Silver|International|Inter-Continental|Intercontinental|Youth|Continental|Asia|Asian|Oriental|Latino|Fedelatin|Fecarbox|Global|Diamond|Emeritus|Franchise";
const ORG = new RegExp(`^(?:[A-Z][A-Z0-9&.-]{1,9}(?: (?:${NAMED}))*(?: \\((?:Super|Regular|Unified|Undisputed)\\))?|The Ring|British|Commonwealth|lineal)$`);
const STATUS: Record<string, "interim" | "vacant" | "undisputed" | "unified"> = { interim: "interim", vacant: "vacant", undisputed: "undisputed", unified: "unified" };

/** "WBA (Super), IBF and The Ring heavyweight titles" → its parts, or null if it is not that shape. */
function parseTitle(s: string) {
  const m = s.match(/^(.+?)\s+((?:(?:female|women's|junior|super|light|mini|minimum)[\s-]+)*[a-z]+weight)\s+(title|titles|championship)$/i);
  if (!m) return null;
  const div = division(m[2]);
  if (!div) return null;
  const flags = new Set<string>();
  const words = m[1].replace(/\b(interim|vacant|undisputed|unified)\b/gi, (w) => (flags.add(STATUS[w.toLowerCase()]), "")).replace(/\s+/g, " ").trim();
  // the European title is the EBU's; British and Commonwealth stay as their names
  const orgs = words.split(/,\s*(?:and\s+)?|\s+and\s+/).map((o) => (o.trim() === "European" ? "EBU" : o.trim())).filter(Boolean);
  if (!orgs.length || !orgs.every((o) => ORG.test(o))) return null;
  return { orgs, div, plural: m[3].toLowerCase() === "titles" || orgs.length > 1, flags };
}

function list(items: string[], and: string) {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${and} ${items.at(-1)}`;
}

type Verb = "won" | "retained" | "lost" | "for";

/** A title name in the page's language: "Titul WBO · křížová váha", or with a verb "Obhajoba titulu WBO · křížová váha". */
export function titleName(text: string, locale: Locale, verb?: Verb): string {
  if (locale === "en") return text;
  const p = parseTitle(text.trim());
  if (!p) return text;
  const t = getDict(locale);
  const n = t.notes;
  const d = divName(t, p.div);
  const dv = locale === "de" ? d : d.toLowerCase();
  const kind = [p.flags.has("interim") && n.interim, p.flags.has("vacant") && n.vacant, p.flags.has("undisputed") && n.undisputed].filter(Boolean).join(", ");
  const head = verb ? n[`${verb}${p.plural ? "N" : "1"}`] : p.plural ? n.titles : n.title;
  return `${head} ${list(p.orgs, n.and)}${kind ? ` (${kind})` : ""} · ${dv}`;
}

const VERBS: [RegExp, Verb][] = [
  [/^won\s+/i, "won"], [/^retained\s+/i, "retained"], [/^defended\s+/i, "retained"], [/^lost\s+/i, "lost"], [/^for\s+(the\s+)?/i, "for"],
];
const FIXED: Record<string, "debut" | "koOnly" | "dateUnknown" | "datePlaceUnknown"> = {
  "professional debut": "debut", "(via ko only)": "koOnly", "exact date unknown": "dateUnknown", "exact date and location unknown": "datePlaceUnknown",
};

/** A bout note in the page's language, part by part ("Retained …; Won …"). */
export function boutNote(text: string | null | undefined, locale: Locale): string {
  if (!text || locale === "en") return text ?? "";
  const n = getDict(locale).notes;
  return text
    .split(/;\s*/)
    .map((part) => {
      const fixed = FIXED[part.trim().toLowerCase().replace(/\.$/, "")];
      if (fixed) return n[fixed];
      for (const [re, key] of VERBS) {
        if (!re.test(part)) continue;
        const rest = part.replace(re, "");
        const name = titleName(rest, locale, key);
        return name === rest ? part : name;
      }
      const name = titleName(part, locale);
      return name;
    })
    .join("; ");
}

/** Broadcasters from the schedule ("TNT and DAZN") with the page's "and". */
export const tvName = (tv: string, locale: Locale) => tv.replace(/\s+and\s+/g, ` ${getDict(locale).notes.and} `);
