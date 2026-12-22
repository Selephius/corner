/**
 * ROSTER — the fighters CORNER. tracks, with hand-kept metadata (nickname, aliases,
 * country, division). Records, bouts, titles, photos and stories come from
 * Wikipedia via `npm run import:wiki` (src/data/wiki.json), which also adds
 * every current WBA/WBC/IBF/WBO champion automatically.
 * `record`, `titles` and the physical stats below are only fallbacks.
 */

export type Sex = "M" | "F";
export type Stance = "Orthodox" | "Southpaw" | "Switch";

export interface WeightClass {
  slug: string;
  name: string;
  limitLb: number | null;
  sex: Sex;
}

export const WEIGHT_CLASSES: WeightClass[] = [
  { slug: "minimumweight", name: "Minimumweight", limitLb: 105, sex: "M" },
  { slug: "light-flyweight", name: "Light Flyweight", limitLb: 108, sex: "M" },
  { slug: "flyweight", name: "Flyweight", limitLb: 112, sex: "M" },
  { slug: "super-flyweight", name: "Super Flyweight", limitLb: 115, sex: "M" },
  { slug: "bantamweight", name: "Bantamweight", limitLb: 118, sex: "M" },
  { slug: "super-bantamweight", name: "Super Bantamweight", limitLb: 122, sex: "M" },
  { slug: "featherweight", name: "Featherweight", limitLb: 126, sex: "M" },
  { slug: "super-featherweight", name: "Super Featherweight", limitLb: 130, sex: "M" },
  { slug: "lightweight", name: "Lightweight", limitLb: 135, sex: "M" },
  { slug: "super-lightweight", name: "Super Lightweight", limitLb: 140, sex: "M" },
  { slug: "welterweight", name: "Welterweight", limitLb: 147, sex: "M" },
  { slug: "super-welterweight", name: "Super Welterweight", limitLb: 154, sex: "M" },
  { slug: "middleweight", name: "Middleweight", limitLb: 160, sex: "M" },
  { slug: "super-middleweight", name: "Super Middleweight", limitLb: 168, sex: "M" },
  { slug: "light-heavyweight", name: "Light Heavyweight", limitLb: 175, sex: "M" },
  { slug: "cruiserweight", name: "Cruiserweight", limitLb: 200, sex: "M" },
  { slug: "heavyweight", name: "Heavyweight", limitLb: null, sex: "M" },
];
const MEN_CLASSES = [...WEIGHT_CLASSES];
// "women" = women's pound-for-pound; then one women's division per men's class ("women-featherweight" …)
WEIGHT_CLASSES.push(
  { slug: "women", name: "Women's Pound-for-Pound", limitLb: null, sex: "F" },
  ...MEN_CLASSES.map((w) => ({ ...w, slug: `women-${w.slug}`, name: `Women's ${w.name}`, sex: "F" as const })),
);

/** Sanctioning bodies tracked by CORNER. — the four majors only, for now. */
export const ORGANIZATIONS = [
  {
    code: "WBA",
    name: "World Boxing Association",
    founded: 1921,
    foundedNote: "as the NBA; renamed 1962",
    notes: "Oldest of the four major bodies; awards multiple belt tiers.",
    color: "#d4a72c",
    // photo of the world title belt (Wikimedia Commons; cropped)
    belt: { src: "/img/belts/wba.jpg", author: "Johnnynajjar", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:WBA_CHAMPIONSHIP_BELT_cropped.jpg" },
  },
  {
    code: "WBC",
    name: "World Boxing Council",
    founded: 1963,
    foundedNote: null,
    notes: "Known for its green and gold belt and high profile among major stars.",
    color: "#22a55a",
    // photo of the world title belt (Wikimedia Commons; cropped)
    belt: { src: "/img/belts/wbc.jpg", author: "Brain66677888", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:WBC_Heavyweight_Champion_belt.jpg" },
  },
  {
    code: "IBF",
    name: "International Boxing Federation",
    founded: 1983,
    foundedNote: "formed from the USBA",
    notes: "Recognized as a major body in the 1980s; known for strict mandatory title defenses.",
    color: "#e5262d",
    // photo of the world title belt (Wikimedia Commons; cropped)
    belt: { src: "/img/belts/ibf.jpg", author: "Johnnynajjar", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:IBFworldbelt.jpg" },
  },
  {
    code: "WBO",
    name: "World Boxing Organization",
    founded: 1988,
    foundedNote: null,
    notes: "Youngest of the four major sanctioning bodies; gained full major status in the 2000s.",
    color: "#3b82f6",
    // photo of the world title belt (Wikimedia Commons; cropped)
    belt: { src: "/img/belts/wbo.jpg", author: "Arvee Eco (cropped, rotated)", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0" as string | null, sourceUrl: "https://commons.wikimedia.org/wiki/File:Nonito_Donaire_2011.jpg" },
  },
] as const;

export type OrgCode = (typeof ORGANIZATIONS)[number]["code"];

export interface SeedFighter {
  slug: string;
  first: string;
  last: string;
  nick?: string;
  country: string; // ISO alpha-2
  sex?: Sex;
  dob?: string;
  stance: Stance;
  height?: number; // cm
  reach?: number; // cm
  division: string; // weight class slug
  record: [w: number, l: number, d: number, ko: number];
  seed: number; // fallback rating when a fighter has no imported bouts
  titles?: OrgCode[]; // belts held (major four only)
  aliases?: string[];
  wiki?: string; // Wikipedia article title, when "First Last" is ambiguous
  comeback?: boolean; // announced a return: keep in the active rankings despite a long layoff
}

// prettier-ignore
export const FIGHTERS: SeedFighter[] = [
  // Heavyweight
  { slug: "oleksandr-usyk", first: "Oleksandr", last: "Usyk", country: "UA", dob: "1987-01-17", stance: "Southpaw", height: 191, reach: 198, division: "heavyweight", record: [24, 0, 0, 15], seed: 1880, titles: ["WBC", "WBA", "IBF", "WBO"], aliases: ["Aleksandr Usyk", "Alexander Usyk"] },
  { slug: "daniel-dubois", first: "Daniel", last: "Dubois", nick: "Dynamite", country: "GB", dob: "1997-09-06", stance: "Orthodox", height: 196, reach: 198, division: "heavyweight", record: [22, 3, 0, 21], seed: 1700 },
  { slug: "joseph-parker", first: "Joseph", last: "Parker", country: "NZ", dob: "1992-01-09", stance: "Orthodox", height: 193, reach: 193, division: "heavyweight", record: [36, 3, 0, 24], seed: 1720 },
  { slug: "tyson-fury", first: "Tyson", last: "Fury", nick: "The Gypsy King", country: "GB", dob: "1988-08-12", stance: "Orthodox", height: 206, reach: 216, division: "heavyweight", record: [34, 2, 1, 24], seed: 1830 },
  { slug: "anthony-joshua", first: "Anthony", last: "Joshua", nick: "AJ", country: "GB", dob: "1989-10-15", stance: "Orthodox", height: 198, reach: 208, division: "heavyweight", record: [28, 4, 0, 25], seed: 1800 },
  { slug: "agit-kabayel", first: "Agit", last: "Kabayel", country: "DE", dob: "1992-09-28", stance: "Orthodox", height: 191, reach: 203, division: "heavyweight", record: [26, 0, 0, 18], seed: 1690 },
  { slug: "zhilei-zhang", first: "Zhilei", last: "Zhang", nick: "Big Bang", country: "CN", dob: "1983-05-02", stance: "Southpaw", height: 198, reach: 208, division: "heavyweight", record: [27, 3, 1, 22], seed: 1720 },
  // Cruiserweight
  { slug: "jai-opetaia", first: "Jai", last: "Opetaia", country: "AU", dob: "1995-02-16", stance: "Southpaw", height: 189, reach: 191, division: "cruiserweight", record: [27, 0, 0, 21], seed: 1760, titles: ["IBF"] },
  { slug: "gilberto-ramirez", first: "Gilberto", last: "Ramírez", nick: "Zurdo", country: "MX", dob: "1991-06-19", stance: "Southpaw", height: 189, reach: 197, division: "cruiserweight", record: [47, 1, 0, 30], seed: 1700, aliases: ["Gilberto Ramirez"] },
  // Light heavyweight
  { slug: "dmitry-bivol", first: "Dmitry", last: "Bivol", country: "RU", dob: "1990-12-18", stance: "Orthodox", height: 183, reach: 183, division: "light-heavyweight", record: [24, 1, 0, 12], seed: 1800, titles: ["WBA", "WBC", "IBF", "WBO"], aliases: ["Dmitrii Bivol"] },
  { slug: "artur-beterbiev", first: "Artur", last: "Beterbiev", country: "CA", dob: "1985-01-21", stance: "Orthodox", height: 182, reach: 185, division: "light-heavyweight", record: [20, 1, 0, 20], seed: 1820 },
  { slug: "david-benavidez", first: "David", last: "Benavidez", nick: "El Monstruo", country: "US", dob: "1996-12-17", stance: "Orthodox", height: 188, reach: 188, division: "light-heavyweight", record: [30, 0, 0, 24], seed: 1790 },
  { slug: "joe-smith-jr", first: "Joe", last: "Smith Jr.", nick: "Beef", country: "US", stance: "Orthodox", division: "light-heavyweight", record: [28, 4, 0, 22], seed: 1650, aliases: ["Joe Smith Jr", "Joe Smith"], wiki: "Joe Smith Jr." },
  // Super middleweight
  { slug: "saul-alvarez", first: "Saúl", last: "Álvarez", nick: "Canelo", country: "MX", dob: "1990-07-18", stance: "Orthodox", height: 173, reach: 179, division: "super-middleweight", record: [63, 3, 2, 39], seed: 1840, aliases: ["Canelo Alvarez", "Saul Alvarez"] },
  { slug: "terence-crawford", first: "Terence", last: "Crawford", nick: "Bud", country: "US", dob: "1987-09-28", stance: "Switch", height: 173, reach: 188, division: "super-middleweight", record: [42, 0, 0, 31], seed: 1850, titles: ["WBC", "WBA", "IBF", "WBO"] },
  { slug: "christian-mbilli", first: "Christian", last: "Mbilli", nick: "Solide", country: "FR", dob: "1995-04-26", stance: "Orthodox", height: 172, reach: 180, division: "super-middleweight", record: [28, 0, 0, 23], seed: 1680 },
  // Middleweight
  { slug: "janibek-alimkhanuly", first: "Janibek", last: "Alimkhanuly", nick: "Qazaq Style", country: "KZ", dob: "1993-04-01", stance: "Southpaw", height: 183, reach: 185, division: "middleweight", record: [16, 0, 0, 11], seed: 1720, titles: ["IBF", "WBO"] },
  { slug: "carlos-adames", first: "Carlos", last: "Adames", country: "DO", dob: "1994-01-21", stance: "Orthodox", height: 178, reach: 183, division: "middleweight", record: [24, 1, 1, 18], seed: 1660, titles: ["WBC"] },
  { slug: "jermall-charlo", first: "Jermall", last: "Charlo", nick: "Hit Man", country: "US", stance: "Orthodox", division: "middleweight", record: [33, 0, 0, 22], seed: 1720, wiki: "Jermall Charlo" },
  // Super welterweight
  { slug: "jaron-ennis", first: "Jaron", last: "Ennis", nick: "Boots", country: "US", dob: "1997-07-26", stance: "Switch", height: 178, reach: 188, division: "super-welterweight", record: [33, 0, 0, 30], seed: 1780 },
  { slug: "vergil-ortiz-jr", first: "Vergil", last: "Ortiz Jr.", country: "US", dob: "1998-03-25", stance: "Orthodox", height: 175, reach: 178, division: "super-welterweight", record: [23, 0, 0, 21], seed: 1720 },
  { slug: "sebastian-fundora", first: "Sebastian", last: "Fundora", nick: "The Towering Inferno", country: "US", dob: "1997-12-28", stance: "Southpaw", height: 198, reach: 203, division: "super-welterweight", record: [22, 1, 1, 14], seed: 1690, titles: ["WBC", "WBO"] },
  { slug: "xander-zayas", first: "Xander", last: "Zayas", country: "PR", dob: "2002-09-21", stance: "Orthodox", height: 178, reach: 180, division: "super-welterweight", record: [22, 0, 0, 13], seed: 1640 },
  // Welterweight
  { slug: "lukas-dekys", first: "Lukáš", last: "Dekýš", nick: "The Czech Nightmare", country: "CZ", dob: "1996-11-16", stance: "Orthodox", height: 175, reach: 180, division: "welterweight", record: [21, 0, 0, 7], seed: 1550, wiki: "Lukáš Děkýš", aliases: ["Lukas Dekys", "Lukáš Děkýš"] },
  { slug: "errol-spence-jr", first: "Errol", last: "Spence Jr.", nick: "The Truth", country: "US", dob: "1990-03-22", stance: "Southpaw", height: 177, reach: 183, division: "welterweight", record: [28, 1, 0, 22], seed: 1800 },
  { slug: "brian-norman-jr", first: "Brian", last: "Norman Jr.", country: "US", dob: "2000-10-08", stance: "Orthodox", height: 175, reach: 178, division: "welterweight", record: [27, 0, 0, 21], seed: 1690, titles: ["WBO"] },
  // Super lightweight
  { slug: "emiliano-vargas", first: "Emiliano", last: "Vargas", nick: "El General", country: "US", dob: "2004-04-16", stance: "Orthodox", height: 175, division: "super-lightweight", record: [19, 0, 0, 15], seed: 1600, wiki: "Emiliano Vargas" },
  { slug: "teofimo-lopez", first: "Teofimo", last: "López", nick: "The Takeover", country: "US", dob: "1997-07-30", stance: "Orthodox", height: 173, reach: 175, division: "super-lightweight", record: [22, 1, 0, 13], seed: 1730, titles: ["WBO"], aliases: ["Teofimo Lopez"] },
  // Lightweight
  { slug: "shakur-stevenson", first: "Shakur", last: "Stevenson", country: "US", dob: "1997-06-28", stance: "Southpaw", height: 173, reach: 173, division: "lightweight", record: [24, 0, 0, 11], seed: 1790, titles: ["WBC"] },
  { slug: "gervonta-davis", first: "Gervonta", last: "Davis", nick: "Tank", country: "US", dob: "1994-11-07", stance: "Southpaw", height: 166, reach: 171, division: "lightweight", record: [30, 0, 1, 28], seed: 1800, titles: ["WBA"] },
  { slug: "vasiliy-lomachenko", first: "Vasiliy", last: "Lomachenko", nick: "Hi-Tech", country: "UA", dob: "1988-02-17", stance: "Southpaw", height: 170, reach: 166, division: "lightweight", record: [18, 3, 0, 12], seed: 1780, aliases: ["Vasyl Lomachenko"], comeback: true },
  { slug: "keyshawn-davis", first: "Keyshawn", last: "Davis", country: "US", dob: "1999-03-26", stance: "Orthodox", height: 175, reach: 178, division: "lightweight", record: [13, 0, 0, 9], seed: 1670 },
  // Super featherweight
  { slug: "lamont-roach-jr", first: "Lamont", last: "Roach Jr.", country: "US", dob: "1995-08-29", stance: "Orthodox", height: 170, reach: 175, division: "super-featherweight", record: [25, 1, 2, 10], seed: 1680, titles: ["WBA"] },
  // Featherweight
  { slug: "rafael-espinoza", first: "Rafael", last: "Espinoza", country: "MX", dob: "1994-04-14", stance: "Orthodox", height: 185, reach: 188, division: "featherweight", record: [26, 0, 0, 22], seed: 1700, titles: ["WBO"] },
  { slug: "nick-ball", first: "Nick", last: "Ball", country: "GB", dob: "1997-02-02", stance: "Orthodox", height: 157, reach: 160, division: "featherweight", record: [22, 0, 1, 13], seed: 1680, titles: ["WBA"] },
  // Super bantamweight
  { slug: "naoya-inoue", first: "Naoya", last: "Inoue", nick: "The Monster", country: "JP", dob: "1993-04-10", stance: "Orthodox", height: 165, reach: 171, division: "super-bantamweight", record: [31, 0, 0, 27], seed: 1860, titles: ["WBC", "WBA", "IBF", "WBO"] },
  { slug: "stephen-fulton", first: "Stephen", last: "Fulton Jr.", nick: "Cool Boy Steph", country: "US", dob: "1994-07-17", stance: "Orthodox", height: 168, reach: 179, division: "featherweight", record: [23, 1, 0, 8], seed: 1760 },
  { slug: "marlon-tapales", first: "Marlon", last: "Tapales", nick: "Nightmare", country: "PH", dob: "1992-03-23", stance: "Southpaw", height: 163, reach: 165, division: "super-bantamweight", record: [37, 4, 0, 19], seed: 1700 },
  { slug: "ludumo-lamati", first: "Ludumo", last: "Lamati", country: "ZA", stance: "Orthodox", division: "super-bantamweight", record: [17, 1, 0, 11], seed: 1600, wiki: "Ludumo Lamati" },
  { slug: "luis-nery", first: "Luis", last: "Nery", nick: "Pantera", country: "MX", dob: "1994-12-12", stance: "Southpaw", height: 165, reach: 168, division: "super-bantamweight", record: [35, 2, 0, 27], seed: 1700 },
  { slug: "murodjon-akhmadaliev", first: "Murodjon", last: "Akhmadaliev", nick: "MJ", country: "UZ", dob: "1994-11-02", stance: "Southpaw", height: 166, reach: 170, division: "super-bantamweight", record: [13, 2, 0, 11], seed: 1720 },
  // Bantamweight
  { slug: "junto-nakatani", first: "Junto", last: "Nakatani", nick: "Big Bang", country: "JP", dob: "1998-01-02", stance: "Southpaw", height: 171, reach: 177, division: "bantamweight", record: [31, 0, 0, 24], seed: 1790, titles: ["WBC", "IBF"] },
  // Super flyweight
  { slug: "jesse-rodriguez", first: "Jesse", last: "Rodríguez", nick: "Bam", country: "US", dob: "2000-01-20", stance: "Southpaw", height: 163, reach: 166, division: "super-flyweight", record: [22, 0, 0, 15], seed: 1780, titles: ["WBC", "WBO"], aliases: ["Jesse Rodriguez", "Bam Rodriguez"] },
  // Minimumweight
  { slug: "oscar-collazo", first: "Oscar", last: "Collazo", country: "PR", dob: "1997-01-19", stance: "Southpaw", height: 160, reach: 163, division: "minimumweight", record: [12, 0, 0, 9], seed: 1680, titles: ["WBO", "WBA"] },
  // Women
  { slug: "katie-taylor", first: "Katie", last: "Taylor", country: "IE", sex: "F", dob: "1986-07-02", stance: "Orthodox", height: 165, reach: 168, division: "women", record: [24, 1, 0, 6], seed: 1760, titles: ["WBA", "WBC", "IBF", "WBO"] },
  { slug: "amanda-serrano", first: "Amanda", last: "Serrano", nick: "The Real Deal", country: "PR", sex: "F", dob: "1988-10-09", stance: "Southpaw", height: 165, reach: 168, division: "women", record: [47, 3, 1, 31], seed: 1760 },
  { slug: "chantelle-cameron", first: "Chantelle", last: "Cameron", country: "GB", sex: "F", dob: "1991-01-20", stance: "Orthodox", height: 170, reach: 170, division: "women", record: [20, 1, 0, 8], seed: 1720 },
  { slug: "claressa-shields", first: "Claressa", last: "Shields", nick: "GWOAT", country: "US", sex: "F", dob: "1995-03-17", stance: "Orthodox", height: 173, reach: 175, division: "women", record: [16, 0, 0, 3], seed: 1790, titles: ["WBC", "WBA", "IBF", "WBO"] },
  // No Wikipedia article yet: profile from hand-kept facts (story in src/data/manualStories.ts), no bouts, so no ranking place.
  // Seed = what stubRating() gives an untracked opponent with 14 bouts and a regional title.
  { slug: "skye-falzon", first: "Skye", last: "Falzon", country: "AU", sex: "F", stance: "Orthodox", division: "women-featherweight", record: [12, 2, 0, 7], seed: 1550 },
];
