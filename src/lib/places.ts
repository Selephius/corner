import type { Locale } from "@/i18n/config";

/**
 * Fight locations come from English sources ("Max-Schmeling-Halle, Berlin, Germany", "Las Vegas, Nevada, U.S.").
 * place() translates the parts readers know in their own language (countries, UK nations, US states,
 * big cities) and leaves venues and smaller towns as they are, since those keep their own names.
 * Runs at build time only, so the dictionary never reaches the browser.
 */

type Names = [cs: string, pl: string, de: string];

const NAMES: Record<string, Names> = {
  // the US and the UK the way people say them
  "U.S.": ["USA", "USA", "USA"], "U.S": ["USA", "USA", "USA"], US: ["USA", "USA", "USA"], USA: ["USA", "USA", "USA"],
  "United States": ["USA", "USA", "USA"], UAE: ["SAE", "ZEA", "VAE"],
  England: ["Anglie", "Anglia", "England"], Scotland: ["Skotsko", "Szkocja", "Schottland"],
  Wales: ["Wales", "Walia", "Wales"], "Northern Ireland": ["Severní Irsko", "Irlandia Północna", "Nordirland"],
  // countries that no longer exist (Intl does not name them)
  "Soviet Union": ["Sovětský svaz", "Związek Radziecki", "Sowjetunion"], USSR: ["SSSR", "ZSRR", "UdSSR"],
  "West Germany": ["Západní Německo", "RFN", "BRD"], "East Germany": ["Východní Německo", "NRD", "DDR"],
  Yugoslavia: ["Jugoslávie", "Jugosławia", "Jugoslawien"], Czechoslovakia: ["Československo", "Czechosłowacja", "Tschechoslowakei"],
  "Czech Republic": ["Česko", "Czechy", "Tschechien"], "Republic of Ireland": ["Irsko", "Irlandia", "Irland"],
  "Ivory Coast": ["Pobřeží slonoviny", "Wybrzeże Kości Słoniowej", "Elfenbeinküste"],
  // US states and other regions whose names change
  California: ["Kalifornie", "Kalifornia", "Kalifornien"], Texas: ["Texas", "Teksas", "Texas"],
  "New York": ["New York", "Nowy Jork", "New York"], Pennsylvania: ["Pensylvánie", "Pensylwania", "Pennsylvania"],
  Louisiana: ["Louisiana", "Luizjana", "Louisiana"], Virginia: ["Virginie", "Wirginia", "Virginia"],
  "West Virginia": ["Západní Virginie", "Wirginia Zachodnia", "West Virginia"],
  "New Mexico": ["Nové Mexiko", "Nowy Meksyk", "New Mexico"], Hawaii: ["Havaj", "Hawaje", "Hawaii"],
  "North Carolina": ["Severní Karolína", "Karolina Północna", "North Carolina"],
  "South Carolina": ["Jižní Karolína", "Karolina Południowa", "South Carolina"],
  "North Dakota": ["Severní Dakota", "Dakota Północna", "North Dakota"], "South Dakota": ["Jižní Dakota", "Dakota Południowa", "South Dakota"],
  "Baja California": ["Dolní Kalifornie", "Kalifornia Dolna", "Niederkalifornien"],
  "Baja California Sur": ["Jižní Dolní Kalifornie", "Kalifornia Dolna Południowa", "Baja California Sur"],
  Bavaria: ["Bavorsko", "Bawaria", "Bayern"], Saxony: ["Sasko", "Saksonia", "Sachsen"], Sicily: ["Sicílie", "Sycylia", "Sizilien"],
  // big cities
  "New York City": ["New York", "Nowy Jork", "New York City"], "Mexico City": ["Ciudad de México", "Meksyk", "Mexiko-Stadt"],
  London: ["Londýn", "Londyn", "London"], Tokyo: ["Tokio", "Tokio", "Tokio"], Moscow: ["Moskva", "Moskwa", "Moskau"],
  Paris: ["Paříž", "Paryż", "Paris"], Rome: ["Řím", "Rzym", "Rom"], Warsaw: ["Varšava", "Warszawa", "Warschau"],
  Munich: ["Mnichov", "Monachium", "München"], Vienna: ["Vídeň", "Wiedeń", "Wien"], Cologne: ["Kolín nad Rýnem", "Kolonia", "Köln"],
  Prague: ["Praha", "Praga", "Prag"], Berlin: ["Berlín", "Berlin", "Berlin"], Hamburg: ["Hamburk", "Hamburg", "Hamburg"],
  Copenhagen: ["Kodaň", "Kopenhaga", "Kopenhagen"], Brussels: ["Brusel", "Bruksela", "Brüssel"], Milan: ["Milán", "Mediolan", "Mailand"],
  Naples: ["Neapol", "Neapol", "Neapel"], Turin: ["Turín", "Turyn", "Turin"], Lisbon: ["Lisabon", "Lizbona", "Lissabon"],
  Athens: ["Atény", "Ateny", "Athen"], Kyiv: ["Kyjev", "Kijów", "Kiew"], Kiev: ["Kyjev", "Kijów", "Kiew"],
  "Saint Petersburg": ["Petrohrad", "Petersburg", "Sankt Petersburg"], "St. Petersburg": ["Petrohrad", "Petersburg", "Sankt Petersburg"],
  Ekaterinburg: ["Jekatěrinburg", "Jekaterynburg", "Jekaterinburg"], Yekaterinburg: ["Jekatěrinburg", "Jekaterynburg", "Jekaterinburg"],
  Belgrade: ["Bělehrad", "Belgrad", "Belgrad"], Bucharest: ["Bukurešť", "Bukareszt", "Bukarest"], Sofia: ["Sofie", "Sofia", "Sofia"],
  Kraków: ["Krakov", "Kraków", "Krakau"], Krakow: ["Krakov", "Kraków", "Krakau"], Wrocław: ["Vratislav", "Wrocław", "Breslau"],
  Zurich: ["Curych", "Zurych", "Zürich"], Geneva: ["Ženeva", "Genewa", "Genf"], Montreal: ["Montréal", "Montreal", "Montreal"],
  Riyadh: ["Rijád", "Rijad", "Riad"], Jeddah: ["Džidda", "Dżudda", "Dschidda"], Dubai: ["Dubaj", "Dubaj", "Dubai"],
  "Abu Dhabi": ["Abú Zabí", "Abu Zabi", "Abu Dhabi"], Beijing: ["Peking", "Pekin", "Peking"], Shanghai: ["Šanghaj", "Szanghaj", "Shanghai"],
  Macau: ["Macao", "Makau", "Macau"], Macao: ["Macao", "Makau", "Macau"], Seoul: ["Soul", "Seul", "Seoul"],
  Havana: ["Havana", "Hawana", "Havanna"], "Panama City": ["Panama", "Panama", "Panama-Stadt"],
  "Cape Town": ["Kapské Město", "Kapsztad", "Kapstadt"], Philadelphia: ["Filadelfie", "Filadelfia", "Philadelphia"],
  "New Orleans": ["New Orleans", "Nowy Orlean", "New Orleans"],
};

// the same word can be the US state or the country: Atlanta, Georgia vs Tbilisi, Georgia
const GEORGIA_TOWNS = new Set(["Tbilisi", "Batumi", "Kutaisi", "Rustavi"]);
const GEORGIA_STATE: Names = ["Georgie", "Georgia", "Georgia"];

// English country name → ISO code, so Intl can name it in the reader's language
const COUNTRY_CODE = (() => {
  const en = new Intl.DisplayNames(["en"], { type: "region" });
  const m = new Map<string, string>();
  for (let a = 65; a <= 90; a++)
    for (let b = 65; b <= 90; b++) {
      const code = String.fromCharCode(a, b);
      try {
        const n = en.of(code);
        if (n && n !== code && !m.has(n)) m.set(n, code);
      } catch {}
    }
  return m;
})();

const LANG = { cs: 0, pl: 1, de: 2 } as const;
const regionNames: Partial<Record<Locale, Intl.DisplayNames>> = {};

function part(p: string, prev: string | undefined, locale: Exclude<Locale, "en">): string {
  const i = LANG[locale];
  if (p === "Georgia" && !(prev && GEORGIA_TOWNS.has(prev))) return GEORGIA_STATE[i];
  if (NAMES[p]) return NAMES[p][i];
  const code = COUNTRY_CODE.get(p);
  if (code) return (regionNames[locale] ??= new Intl.DisplayNames([locale], { type: "region" })).of(code) ?? p;
  return p;
}

const cache = new Map<string, string>();

export function place(text: string | null | undefined, locale: Locale): string {
  if (!text) return text ?? "";
  if (locale === "en") return text;
  const key = locale + "|" + text;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const parts = text.split(",").map((s) => s.trim());
  const out = parts.map((p, k) => part(p, parts[k - 1], locale)).join(", ");
  cache.set(key, out);
  return out;
}

const US_STATES = new Set(
  "Alabama,Alaska,Arizona,Arkansas,California,Colorado,Connecticut,Delaware,Florida,Georgia,Hawaii,Idaho,Illinois,Indiana,Iowa,Kansas,Kentucky,Louisiana,Maine,Maryland,Massachusetts,Michigan,Minnesota,Mississippi,Missouri,Montana,Nebraska,Nevada,New Hampshire,New Jersey,New Mexico,New York,North Carolina,North Dakota,Ohio,Oklahoma,Oregon,Pennsylvania,Rhode Island,South Carolina,South Dakota,Tennessee,Texas,Utah,Vermont,Virginia,Washington,West Virginia,Wisconsin,Wyoming,D.C.".split(","),
);
const UK = new Set(["England", "Scotland", "Wales", "Northern Ireland", "UK", "United Kingdom"]);
const US = new Set(["U.S.", "U.S", "US", "USA", "United States"]);
// big fight cities that schedules often give without a country
const CITIES: Record<string, string> = {
  "Las Vegas": "US", "New York": "US", "New York City": "US", "Los Angeles": "US", "San Francisco": "US", "San Antonio": "US",
  Tokyo: "JP", Osaka: "JP", Yokohama: "JP", Riyadh: "SA", Jeddah: "SA", London: "GB", Manchester: "GB", Liverpool: "GB",
  Glasgow: "GB", Cardiff: "GB", Belfast: "GB", Dublin: "IE", "Mexico City": "MX", Monterrey: "MX", Guadalajara: "MX",
};

/** ISO code of the country a fight location is in ("Las Vegas, Nevada" → US), or null when it can't be told. */
export function countryOfPlace(text: string | null | undefined): string | null {
  if (!text) return null;
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  const last = parts[parts.length - 1];
  if (!last) return null;
  if (last === "Georgia") return parts.length > 1 && GEORGIA_TOWNS.has(parts[parts.length - 2]) ? "GE" : "US";
  if (US.has(last) || US_STATES.has(last)) return "US";
  if (UK.has(last)) return "GB";
  if (last === "Czech Republic") return "CZ";
  if (last === "Republic of Ireland") return "IE";
  return COUNTRY_CODE.get(last) ?? CITIES[parts[0]] ?? null;
}
